import { configureStore, createSlice } from '@reduxjs/toolkit';

// Format helper: current local date-time in YYYY-MM-DDTHH:MM
const getLocalISODateTime = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

// 1. Form Slice: manages the left-side structured input form
const initialFormState = {
  id: null, // Set if modifying a logged interaction
  hcp_name: '',
  type: 'Meeting',
  datetime: getLocalISODateTime(),
  attendees: [],
  topics: '',
  sentiment: 'Neutral',
  outcomes: '',
  suggested_follow_ups: [],
  materials_shared: [],
  samples_distributed: [],
  isSaving: false
};

const formSlice = createSlice({
  name: 'form',
  initialState: initialFormState,
  reducers: {
    setField: (state, action) => {
      const { field, value } = action.payload;
      state[field] = value;
    },
    setForm: (state, action) => {
      const data = action.payload;
      state.id = data.id || null;
      state.hcp_name = data.hcp_name || '';
      state.type = data.type || 'Meeting';
      if (data.datetime) {
        // format datetime to remove seconds/Z if present, keeping YYYY-MM-DDTHH:MM
        state.datetime = data.datetime.substring(0, 16);
      } else {
        state.datetime = getLocalISODateTime();
      }
      state.attendees = data.attendees || [];
      state.topics = data.topics || '';
      state.sentiment = data.sentiment || 'Neutral';
      state.outcomes = data.outcomes || '';
      state.suggested_follow_ups = data.suggested_follow_ups || data.follow_up_actions || [];
      state.materials_shared = data.materials_shared || [];
      state.samples_distributed = data.samples_distributed || [];
    },
    clearForm: () => initialFormState,
    addAttendee: (state, action) => {
      if (!state.attendees.includes(action.payload)) {
        state.attendees.push(action.payload);
      }
    },
    removeAttendee: (state, action) => {
      state.attendees = state.attendees.filter(name => name !== action.payload);
    },
    toggleMaterialShared: (state, action) => {
      const material = action.payload;
      if (state.materials_shared.includes(material)) {
        state.materials_shared = state.materials_shared.filter(m => m !== material);
      } else {
        state.materials_shared.push(material);
      }
    },
    toggleSampleDistributed: (state, action) => {
      const sample = action.payload;
      if (state.samples_distributed.includes(sample)) {
        state.samples_distributed = state.samples_distributed.filter(s => s !== sample);
      } else {
        state.samples_distributed.push(sample);
      }
    },
    toggleFollowUpAction: (state, action) => {
      const actionItem = action.payload;
      if (state.suggested_follow_ups.includes(actionItem)) {
        state.suggested_follow_ups = state.suggested_follow_ups.filter(item => item !== actionItem);
      } else {
        state.suggested_follow_ups.push(actionItem);
      }
    },
    setSavingState: (state, action) => {
      state.isSaving = action.payload;
    }
  }
});

// 2. Chat Slice: manages conversational AI logs on the right side
const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    messages: [
      {
        role: 'assistant',
        text: "Hello! I am your AI CRM Assistant. Type standard notes like *'Met Dr. Smith today, discussed LipidLow efficacy trials, positive sentiment'* and I will extract the data and fill the form for you."
      }
    ],
    isLoading: false,
    error: null
  },
  reducers: {
    addMessage: (state, action) => {
      state.messages.push(action.payload);
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    clearChat: (state) => {
      state.messages = [
        {
          role: 'assistant',
          text: "Hello! I am your AI CRM Assistant. Type standard notes like *'Met Dr. Smith today, discussed LipidLow efficacy data, positive'* and I will extract the data and fill the form for you."
        }
      ];
    }
  }
});

// 3. Metadata Slice: stores lists of HCPs, materials, samples, and historical interaction logs
const metadataSlice = createSlice({
  name: 'metadata',
  initialState: {
    hcps: [],
    materials: [],
    samples: [],
    history: [],
    isLoading: false,
    error: null
  },
  reducers: {
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setMetadata: (state, action) => {
      const { hcps, materials, samples } = action.payload;
      state.hcps = hcps || [];
      state.materials = materials || [];
      state.samples = samples || [];
    },
    setHistory: (state, action) => {
      state.history = action.payload || [];
    },
    addHistoryItem: (state, action) => {
      // Prepend to show newest first
      state.history.unshift(action.payload);
    },
    updateHistoryItem: (state, action) => {
      const updatedItem = action.payload;
      const index = state.history.findIndex(item => item.id === updatedItem.id);
      if (index !== -1) {
        state.history[index] = updatedItem;
      }
    }
  }
});

export const {
  setField,
  setForm,
  clearForm,
  addAttendee,
  removeAttendee,
  toggleMaterialShared,
  toggleSampleDistributed,
  toggleFollowUpAction,
  setSavingState
} = formSlice.actions;

export const {
  addMessage,
  setLoading: setChatLoading,
  setError: setChatError,
  clearChat
} = chatSlice.actions;

export const {
  setLoading: setMetadataLoading,
  setMetadata,
  setHistory,
  addHistoryItem,
  updateHistoryItem
} = metadataSlice.actions;

export const store = configureStore({
  reducer: {
    form: formSlice.reducer,
    chat: chatSlice.reducer,
    metadata: metadataSlice.reducer
  }
});
