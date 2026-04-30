import { useEffect, useMemo, useRef, useState } from 'react';
import './App.css';
import {
  getSupabaseSession,
  isSupabaseConfigured,
  loadCloudState,
  loadNormalizedState,
  saveCloudState,
  saveNormalizedState,
  signInAnonymously,
  signInWithEmail,
  signOutSupabase,
  supabase,
} from './supabaseClient';

const STORAGE_KEY = 'trielle-cycle-state';

const symptomOptions = [
  { label: 'Cramps', emoji: '🌙' },
  { label: 'Headache', emoji: '☁️' },
  { label: 'Bloating', emoji: '🫧' },
  { label: 'Tenderness', emoji: '🌸' },
  { label: 'Fatigue', emoji: '🧸' },
  { label: 'Acne', emoji: '✨' },
];
const moodOptions = [
  { label: 'Calm', emoji: '🕊️' },
  { label: 'Sensitive', emoji: '💗' },
  { label: 'Focused', emoji: '🎀' },
  { label: 'Tired', emoji: '🛌' },
  { label: 'Anxious', emoji: '☁️' },
  { label: 'Energized', emoji: '🌞' },
];
const symptoms = symptomOptions.map((item) => item.label);

const navItems = {
  Dashboard: '🏠 Dashboard',
  Calendar: '🗓️ Calendar',
  Log: '🩷 Period Log',
  Symptoms: '🌷 Symptoms',
  Predictions: '🔮 Predictions',
  Temperature: '🌡️ Temperature',
  OvulationTest: '🧪 Ovulation Test',
  SexLife: '💞 Sex Life',
  Fertility: '🌱 Fertility',
  Weight: '⚖️ Weight',
  Sleep: '🌙 Sleep',
  BreastExam: '🎗️ Breast Exam',
  Water: '💧 Drink Water',
  PregnancyTest: '🤍 Pregnancy Test',
  Diary: '📔 Diary',
  SkinHair: '🪞 Skin & Hair',
  Medicine: '💊 Medicine',
  Reminders: '🔔 Reminders',
  Insights: '📊 Insights',
  Settings: '🎨 Settings',
  Privacy: '🔒 Privacy',
};

const monthNames = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const trackerConfigs = {
  Temperature: {
    title: '🌡️ Temperature Tracker',
    subtitle: 'Record basal body temperature or daily temperature trends.',
    type: 'Temperature',
    fields: [
      { key: 'temperature', label: 'Temperature', type: 'number', min: '34', max: '42', step: '0.01', unit: '°C', defaultValue: '36.50' },
      { key: 'time', label: 'Time taken', type: 'time', defaultValue: '07:00' },
      { key: 'condition', label: 'Condition', type: 'select', defaultValue: 'Rested', options: ['Rested', 'Poor sleep', 'Sick', 'After movement'] },
    ],
  },
  OvulationTest: {
    title: '🧪 Ovulation Test',
    subtitle: 'Track LH test results and fertile-window clues.',
    type: 'Ovulation test',
    fields: [
      { key: 'result', label: 'Test result', type: 'select', defaultValue: 'Negative', options: ['Negative', 'Low', 'High', 'Peak', 'Positive'] },
      { key: 'brand', label: 'Test brand or strip', type: 'text', defaultValue: '' },
    ],
  },
  SexLife: {
    title: '💞 Sex Life Tracker',
    subtitle: 'Private notes for intimacy, protection, and comfort.',
    type: 'Sex life',
    fields: [
      { key: 'activity', label: 'Activity', type: 'select', defaultValue: 'Sex', options: ['Sex', 'Intimacy', 'No sex today'] },
      { key: 'protection', label: 'Protection', type: 'select', defaultValue: 'Protected', options: ['Protected', 'Unprotected', 'Withdrawal', 'Not applicable'] },
      { key: 'comfort', label: 'Comfort', type: 'select', defaultValue: 'Comfortable', options: ['Comfortable', 'Dryness', 'Pain', 'Bleeding', 'Concern'] },
    ],
  },
  Fertility: {
    title: '🌱 Fertility Signs',
    subtitle: 'Track cervical mucus, libido, cramps, and fertile signs.',
    type: 'Fertility',
    fields: [
      { key: 'mucus', label: 'Cervical mucus', type: 'select', defaultValue: 'Dry', options: ['Dry', 'Sticky', 'Creamy', 'Watery', 'Egg white'] },
      { key: 'libido', label: 'Libido', type: 'select', defaultValue: 'Normal', options: ['Low', 'Normal', 'High'] },
      { key: 'ovulationPain', label: 'Ovulation pain', type: 'select', defaultValue: 'None', options: ['None', 'Left side', 'Right side', 'Both sides'] },
    ],
  },
  Weight: {
    title: '⚖️ Weight Tracker',
    subtitle: 'Log body weight and cycle-related bloating changes.',
    type: 'Weight',
    fields: [
      { key: 'weight', label: 'Weight', type: 'number', min: '20', max: '250', step: '0.1', unit: 'kg', defaultValue: '' },
      { key: 'bloating', label: 'Bloating', type: 'select', defaultValue: 'None', options: ['None', 'Mild', 'Moderate', 'Heavy'] },
    ],
  },
  Sleep: {
    title: '🌙 Sleep Tracker',
    subtitle: 'Track sleep hours and rest quality for cycle patterns.',
    type: 'Sleep',
    fields: [
      { key: 'hours', label: 'Hours slept', type: 'number', min: '0', max: '16', step: '0.5', unit: 'hours', defaultValue: '8' },
      { key: 'quality', label: 'Sleep quality', type: 'select', defaultValue: 'Good', options: ['Poor', 'Okay', 'Good', 'Great'] },
    ],
  },
  BreastExam: {
    title: '🎗️ Breast Self Exam',
    subtitle: 'Log monthly self-checks and any changes you want to remember.',
    type: 'Breast self exam',
    fields: [
      { key: 'completed', label: 'Exam status', type: 'select', defaultValue: 'Completed', options: ['Completed', 'Skipped', 'Reminder needed'] },
      { key: 'changes', label: 'Changes noticed', type: 'select', defaultValue: 'No changes', options: ['No changes', 'Tenderness', 'Lump or thickening', 'Skin change', 'Nipple change', 'Pain'] },
    ],
  },
  Water: {
    title: '💧 Drink Water',
    subtitle: 'Track hydration cups or bottles for the day.',
    type: 'Drink water',
    fields: [
      { key: 'cups', label: 'Water', type: 'number', min: '0', max: '30', step: '1', unit: 'cups', defaultValue: '8' },
      { key: 'hydration', label: 'Hydration feeling', type: 'select', defaultValue: 'Okay', options: ['Thirsty', 'Okay', 'Hydrated', 'Headache'] },
    ],
  },
  PregnancyTest: {
    title: '🤍 Pregnancy Test',
    subtitle: 'Record test date, timing, and result privately.',
    type: 'Pregnancy test',
    fields: [
      { key: 'result', label: 'Test result', type: 'select', defaultValue: 'Negative', options: ['Negative', 'Positive', 'Faint line', 'Invalid', 'Unsure'] },
      { key: 'timing', label: 'Testing time', type: 'select', defaultValue: 'Morning', options: ['Morning', 'Afternoon', 'Evening'] },
      { key: 'brand', label: 'Test brand', type: 'text', defaultValue: '' },
    ],
  },
  Diary: {
    title: '📔 Diary',
    subtitle: 'Write private daily notes about your body, mood, plans, or worries.',
    type: 'Diary',
    fields: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: '' },
      { key: 'entry', label: 'Diary entry', type: 'textarea', defaultValue: '' },
    ],
  },
  SkinHair: {
    title: '🪞 Skin & Hair',
    subtitle: 'Track acne, dryness, oiliness, hair changes, and cycle-related patterns.',
    type: 'Skin and hair',
    fields: [
      { key: 'skin', label: 'Skin today', type: 'select', defaultValue: 'Clear', options: ['Clear', 'Acne', 'Oily', 'Dry', 'Sensitive', 'Dull'] },
      { key: 'hair', label: 'Hair today', type: 'select', defaultValue: 'Normal', options: ['Normal', 'Oily', 'Dry', 'Hair fall', 'Scalp itchy'] },
      { key: 'routine', label: 'Routine used', type: 'text', defaultValue: '' },
    ],
  },
  Medicine: {
    title: '💊 Medicine',
    subtitle: 'Log medicine, supplements, dose, and whether you took it.',
    type: 'Medicine',
    fields: [
      { key: 'name', label: 'Medicine name', type: 'text', defaultValue: '' },
      { key: 'dose', label: 'Dose', type: 'text', defaultValue: '' },
      { key: 'status', label: 'Status', type: 'select', defaultValue: 'Taken', options: ['Taken', 'Skipped', 'Late', 'As needed'] },
      { key: 'time', label: 'Time', type: 'time', defaultValue: '08:00' },
    ],
  },
};

const makeTrackerDefaults = () =>
  Object.fromEntries(
    Object.entries(trackerConfigs).map(([key, config]) => [
      key,
      {
        date: todayIso(),
        ...Object.fromEntries(config.fields.map((field) => [field.key, field.defaultValue])),
        notes: '',
      },
    ])
  );

const palettes = {
  blush: {
    name: 'Blush Bow',
    emoji: '🎀',
    rose: '#f08aa5',
    roseDeep: '#c95b7a',
    peach: '#ffc6a8',
    sage: '#a8d8bd',
    bg1: '#fff4f8',
    bg2: '#ffe7ef',
    bg3: '#fff8e9',
  },
  lavender: {
    name: 'Lavender Milk',
    emoji: '🪻',
    rose: '#c9a7ff',
    roseDeep: '#8f6fc7',
    peach: '#ffc4dd',
    sage: '#b7d8ff',
    bg1: '#faf5ff',
    bg2: '#efe4ff',
    bg3: '#fff0f7',
  },
  strawberry: {
    name: 'Strawberry Cream',
    emoji: '🍓',
    rose: '#ff7f9c',
    roseDeep: '#d94f70',
    peach: '#ffd1dc',
    sage: '#bde8c6',
    bg1: '#fff6f7',
    bg2: '#ffe1e8',
    bg3: '#fff7d7',
  },
  mermaid: {
    name: 'Mermaid Pearl',
    emoji: '🧜‍♀️',
    rose: '#7ddbd3',
    roseDeep: '#438e9f',
    peach: '#ffc7df',
    sage: '#b6f2d8',
    bg1: '#f2fffd',
    bg2: '#dcf7ff',
    bg3: '#fff0f8',
  },
};

const todayIso = () => new Date().toISOString().slice(0, 10);
const makeDateIso = (year, month, day) =>
  `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
const addDays = (date, days) => {
  const next = new Date(`${date}T00:00:00`);
  next.setDate(next.getDate() + days);
  return next.toISOString().slice(0, 10);
};
const daysBetween = (from, to) =>
  Math.ceil((new Date(`${to}T00:00:00`) - new Date(`${from}T00:00:00`)) / 86400000);
const formatDate = (date) =>
  new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(new Date(`${date}T00:00:00`));
const makeId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);

const seedState = {
  profile: {
    name: 'Bestie',
    dateOfBirth: '',
    language: 'English',
    partnerName: '',
    partnerEmail: '',
    gmailBackup: '',
    palette: 'blush',
  },
  preferences: {
    cycleLength: 28,
    periodLength: 5,
    lutealLength: 14,
    theme: 'light',
    reminders: true,
  },
  cycles: [
    {
      id: 'cycle-1',
      startDate: addDays(todayIso(), -23),
      endDate: addDays(todayIso(), -19),
      flow: 'medium',
      symptoms: ['Cramps', 'Fatigue'],
      mood: 'Sensitive',
      notes: 'Initial sample cycle. Replace with your real dates for better accuracy.',
    },
  ],
  dailyLogs: [
    {
      id: 'log-1',
      date: todayIso(),
      symptoms: ['Fatigue'],
      mood: 'Calm',
      severity: 2,
      notes: 'Hydration and rest.',
    },
  ],
  reminders: [
    { id: 'reminder-1', type: 'Period', date: addDays(todayIso(), 4), enabled: true },
    { id: 'reminder-2', type: 'Ovulation', date: addDays(todayIso(), -8), enabled: true },
  ],
  healthLogs: [],
};

function migrateState(state) {
  return {
    ...seedState,
    ...state,
    profile: { ...seedState.profile, ...(state?.profile || {}) },
    preferences: { ...seedState.preferences, ...(state?.preferences || {}) },
    cycles: state?.cycles || seedState.cycles,
    dailyLogs: state?.dailyLogs || seedState.dailyLogs,
    reminders: state?.reminders || seedState.reminders,
    healthLogs: state?.healthLogs || seedState.healthLogs,
  };
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return migrateState(saved ? JSON.parse(saved) : seedState);
  } catch {
    return seedState;
  }
}

function getCycleStats(state) {
  const sorted = [...state.cycles].sort((a, b) => a.startDate.localeCompare(b.startDate));
  const gaps = sorted
    .slice(1)
    .map((cycle, index) => daysBetween(sorted[index].startDate, cycle.startDate))
    .filter((gap) => gap >= 18 && gap <= 45);
  const periodLengths = state.cycles
    .map((cycle) => daysBetween(cycle.startDate, cycle.endDate) + 1)
    .filter((length) => length >= 1 && length <= 12);

  const cycleLength = gaps.length
    ? Math.round(gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length)
    : Number(state.preferences.cycleLength) || 28;
  const periodLength = periodLengths.length
    ? Math.round(periodLengths.reduce((sum, length) => sum + length, 0) / periodLengths.length)
    : Number(state.preferences.periodLength) || 5;

  return {
    cycleLength,
    periodLength,
    historyCount: gaps.length,
    confidence: gaps.length >= 3 ? 'High' : gaps.length >= 1 ? 'Medium' : 'Starter',
  };
}

function getPredictions(state) {
  const stats = getCycleStats(state);
  const latestCycle = [...state.cycles].sort((a, b) => b.startDate.localeCompare(a.startDate))[0];
  const anchor = latestCycle?.startDate || todayIso();
  const lutealLength = Number(state.preferences.lutealLength) || 14;
  const nextPeriod = addDays(anchor, stats.cycleLength);
  const ovulation = addDays(nextPeriod, -lutealLength);
  const fertileStart = addDays(ovulation, -5);
  const fertileEnd = addDays(ovulation, 1);
  const rawDaysRemaining = daysBetween(todayIso(), nextPeriod);
  const daysRemaining = Math.max(0, rawDaysRemaining);
  const missedDays = Math.max(0, Math.abs(Math.min(0, rawDaysRemaining)));
  const cycleDay = Math.max(1, daysBetween(anchor, todayIso()) + 1);

  let phase = 'Follicular 🌷';
  if (cycleDay <= stats.periodLength) phase = 'Period 🩷';
  else if (todayIso() >= fertileStart && todayIso() <= fertileEnd) phase = 'Fertile window 🌼';
  else if (Math.abs(daysBetween(todayIso(), ovulation)) <= 1) phase = 'Ovulation ✨';
  else if (rawDaysRemaining <= lutealLength) phase = 'Luteal 🌙';

  return { nextPeriod, ovulation, fertileStart, fertileEnd, daysRemaining, rawDaysRemaining, missedDays, cycleDay, phase, ...stats };
}

function getLatestDailyLog(state) {
  return [...state.dailyLogs].sort((a, b) => b.date.localeCompare(a.date))[0];
}

function getCarePlan(predictions, dailyLog) {
  const symptomsToday = dailyLog?.symptoms || [];
  const mood = dailyLog?.mood || '';
  const severity = Number(dailyLog?.severity || 0);
  const suggestions = [];
  const exercises = [];
  const foods = [];

  if (predictions.missedDays > 0) {
    suggestions.push('Log your period if it already started, or keep a daily note while waiting.');
    suggestions.push('If pregnancy is possible, consider taking a test after a missed period.');
  } else if (predictions.rawDaysRemaining <= 3) {
    suggestions.push('Prepare period essentials and set a gentle reminder for your expected start date.');
  } else if (predictions.phase.includes('Period')) {
    suggestions.push('Use heat, rest, and lighter tasks if cramps or fatigue are stronger today.');
  } else if (predictions.phase.includes('Fertile') || predictions.phase.includes('Ovulation')) {
    suggestions.push('Track discharge, energy, and mood changes for better pattern insights.');
  } else {
    suggestions.push('Keep a short body note today so future predictions become more personal.');
  }

  if (severity >= 4 || symptomsToday.includes('Cramps')) {
    exercises.push('Gentle stretching, pelvic tilts, or a slow 10-minute walk.');
    foods.push('Warm soup, ginger tea, banana, oatmeal, and magnesium-rich greens.');
  } else if (mood === 'Tired' || symptomsToday.includes('Fatigue')) {
    exercises.push('Low-impact walk, restorative yoga, or light mobility only.');
    foods.push('Eggs, yogurt, beans, rice bowl, avocado, nuts, and plenty of water.');
  } else if (mood === 'Anxious' || mood === 'Sensitive') {
    exercises.push('Breathing practice, slow yoga flow, or easy stretching before bed.');
    foods.push('Dark chocolate, berries, warm tea, salmon or tofu, and whole grains.');
  } else if (mood === 'Energized' || mood === 'Focused') {
    exercises.push('Brisk walk, cycling, dance, pilates, or moderate strength training.');
    foods.push('Lean protein, fruit, sweet potato, leafy vegetables, and water.');
  } else {
    exercises.push('20 minutes of walking, stretching, or any movement that feels comfortable.');
    foods.push('Balanced plate with protein, fiber-rich carbs, vegetables, and hydrating fruit.');
  }

  if (symptomsToday.includes('Bloating')) {
    suggestions.push('Reduce extra salty foods today and sip water regularly.');
    foods.push('Cucumber, banana, ginger, peppermint tea, and simple home-cooked meals.');
  }

  if (symptomsToday.includes('Headache')) {
    suggestions.push('Check hydration, screen brightness, and sleep timing.');
  }

  return {
    suggestions: [...new Set(suggestions)],
    exercises: [...new Set(exercises)],
    foods: [...new Set(foods)],
  };
}

function App() {
  const [state, setState] = useState(() => (isSupabaseConfigured ? seedState : loadState()));
  const [activeView, setActiveView] = useState('Dashboard');
  const [periodForm, setPeriodForm] = useState({
    startDate: todayIso(),
    endDate: todayIso(),
    flow: 'medium',
    symptoms: ['Cramps'],
    mood: 'Calm',
    notes: '',
  });
  const [dailyForm, setDailyForm] = useState({
    date: todayIso(),
    symptoms: ['Fatigue'],
    mood: 'Calm',
    severity: 2,
    notes: '',
  });
  const [trackerForms, setTrackerForms] = useState(makeTrackerDefaults);
  const [supabaseSession, setSupabaseSession] = useState(null);
  const [supabaseEmail, setSupabaseEmail] = useState('');
  const [cloudStatus, setCloudStatus] = useState(
    isSupabaseConfigured ? 'Supabase ready. Sign in to enable cloud backup.' : 'Add Supabase URL and key to enable cloud backup.'
  );
  const [cloudReady, setCloudReady] = useState(!isSupabaseConfigured);
  const cloudLoadedRef = useRef(false);
  const cloudSaveTimerRef = useRef(null);
  const cloudHydratingRef = useRef(false);
  const latestStateRef = useRef(state);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
    latestStateRef.current = state;
  }, [state]);

  useEffect(() => {
    if (!supabase) {
      setCloudReady(true);
      return undefined;
    }

    getSupabaseSession()
      .then(async (session) => {
        if (session) {
          setSupabaseSession(session);
          if (session.user?.email) setSupabaseEmail(session.user.email);
          return;
        }

        setCloudStatus('Creating private Supabase session...');
        const anonymousSession = await signInAnonymously();
        setSupabaseSession(anonymousSession);
        setCloudStatus('Private Supabase session connected. Loading live data...');
      })
      .catch((error) => {
        setCloudStatus(
          `${error.message}. Enable Anonymous sign-ins in Supabase Auth, or use the email sign-in link below.`
        );
        setCloudReady(true);
      });

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      cloudLoadedRef.current = false;
      setSupabaseSession(session);
      if (session?.user?.email) setSupabaseEmail(session.user.email);
    });

    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const userId = supabaseSession?.user?.id;
    if (!userId) {
      cloudLoadedRef.current = false;
      return;
    }

    let cancelled = false;
    cloudHydratingRef.current = true;
    setCloudStatus('Connecting live data to Supabase...');

    loadNormalizedState(userId)
      .then(async (moduleState) => {
        if (cancelled) return;

        if (moduleState) {
          setState(migrateState(moduleState));
          setCloudStatus('Live Supabase module data loaded.');
          return;
        }

        const backup = await loadCloudState(userId);
        if (cancelled) return;

        if (backup?.app_state) {
          setState(migrateState(backup.app_state));
          await saveNormalizedState(userId, migrateState(backup.app_state));
          setCloudStatus(`Backup loaded and migrated into module tables from ${new Date(backup.updated_at).toLocaleString()}.`);
        } else {
          await saveNormalizedState(userId, latestStateRef.current);
          await saveCloudState(userId, latestStateRef.current);
          if (!cancelled) setCloudStatus('No cloud data existed, so your current data was saved to Supabase module tables.');
        }
      })
      .catch((error) => {
        if (!cancelled) setCloudStatus(error.message);
      })
      .finally(() => {
        if (!cancelled) {
          cloudLoadedRef.current = true;
          cloudHydratingRef.current = false;
          setCloudReady(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [supabaseSession?.user?.id]);

  useEffect(() => {
    const userId = supabaseSession?.user?.id;
    if (!userId || !cloudLoadedRef.current || cloudHydratingRef.current) return undefined;

    if (cloudSaveTimerRef.current) clearTimeout(cloudSaveTimerRef.current);
    cloudSaveTimerRef.current = setTimeout(() => {
      Promise.all([
        saveNormalizedState(userId, state),
        saveCloudState(userId, state),
      ])
        .then(() => setCloudStatus(`Live data synced to Supabase at ${new Date().toLocaleTimeString()}.`))
        .catch((error) => setCloudStatus(error.message));
    }, 900);

    return () => {
      if (cloudSaveTimerRef.current) clearTimeout(cloudSaveTimerRef.current);
    };
  }, [state, supabaseSession?.user?.id]);

  const predictions = useMemo(() => getPredictions(state), [state]);
  const palette = palettes[state.profile.palette] || palettes.blush;
  const paletteVars = {
    '--rose': palette.rose,
    '--rose-deep': palette.roseDeep,
    '--peach': palette.peach,
    '--sage': palette.sage,
    '--bg-one': palette.bg1,
    '--bg-two': palette.bg2,
    '--bg-three': palette.bg3,
  };

  const updatePreference = (key, value) => {
    setState((current) => ({
      ...current,
      preferences: { ...current.preferences, [key]: value },
    }));
  };

  const updateProfile = (key, value) => {
    setState((current) => ({
      ...current,
      profile: { ...current.profile, [key]: value },
    }));
  };

  const toggleArrayValue = (setForm, key, value) => {
    setForm((current) => ({
      ...current,
      [key]: current[key].includes(value)
        ? current[key].filter((item) => item !== value)
        : [...current[key], value],
    }));
  };

  const savePeriod = (event) => {
    event.preventDefault();
    setState((current) => ({
      ...current,
      cycles: [{ ...periodForm, id: makeId() }, ...current.cycles],
    }));
    setActiveView('Calendar');
  };

  const saveDailyLog = (event) => {
    event.preventDefault();
    setState((current) => ({
      ...current,
      dailyLogs: [{ ...dailyForm, id: makeId() }, ...current.dailyLogs],
    }));
    setActiveView('Insights');
  };

  const updateTrackerForm = (tracker, key, value) => {
    setTrackerForms((current) => ({
      ...current,
      [tracker]: { ...current[tracker], [key]: value },
    }));
  };

  const saveHealthLog = (tracker, event) => {
    event.preventDefault();
    const config = trackerConfigs[tracker];
    setState((current) => ({
      ...current,
      healthLogs: [{ ...trackerForms[tracker], id: makeId(), type: config.type }, ...current.healthLogs],
    }));
    setTrackerForms((current) => ({
      ...current,
      [tracker]: { ...makeTrackerDefaults()[tracker], date: trackerForms[tracker].date },
    }));
    setActiveView('Insights');
  };

  const addReminder = (type, date) => {
    setState((current) => ({
      ...current,
      reminders: [{ id: makeId(), type, date, enabled: true }, ...current.reminders],
    }));
  };

  const deleteEntry = (collection, id) => {
    setState((current) => ({
      ...current,
      [collection]: current[collection].filter((entry) => entry.id !== id),
    }));
  };

  const exportData = () => {
    navigator.clipboard?.writeText(JSON.stringify(state, null, 2));
  };

  const backupToGmail = () => {
    const backupEmail = state.profile.gmailBackup?.trim();
    if (!backupEmail) return;

    const subject = encodeURIComponent(`Trielle Cycle backup - ${todayIso()}`);
    const body = encodeURIComponent(
      `Trielle Cycle backup created on ${todayIso()}.\n\n${JSON.stringify(state, null, 2)}`
    );
    window.location.href = `mailto:${backupEmail}?subject=${subject}&body=${body}`;
  };

  const sendSupabaseMagicLink = async (event) => {
    event.preventDefault();
    try {
      setCloudStatus('Sending sign-in email...');
      await signInWithEmail(supabaseEmail);
      setCloudStatus('Check your email for the Supabase sign-in link.');
    } catch (error) {
      setCloudStatus(error.message);
    }
  };

  const syncToSupabase = async () => {
    try {
      if (!supabaseSession?.user?.id) throw new Error('Sign in before syncing.');
      setCloudStatus('Syncing backup to Supabase...');
      await saveNormalizedState(supabaseSession.user.id, state);
      await saveCloudState(supabaseSession.user.id, state);
      setCloudStatus(`Backup saved to Supabase on ${new Date().toLocaleString()}.`);
    } catch (error) {
      setCloudStatus(error.message);
    }
  };

  const restoreFromSupabase = async () => {
    try {
      if (!supabaseSession?.user?.id) throw new Error('Sign in before restoring.');
      setCloudStatus('Loading backup from Supabase...');
      const moduleState = await loadNormalizedState(supabaseSession.user.id);
      if (moduleState) {
        setState(migrateState(moduleState));
        setCloudStatus('Restored Supabase module data.');
        return;
      }
      const backup = await loadCloudState(supabaseSession.user.id);
      if (!backup?.app_state) throw new Error('No Supabase backup found yet.');
      setState(migrateState(backup.app_state));
      setCloudStatus(`Restored Supabase backup from ${new Date(backup.updated_at).toLocaleString()}.`);
    } catch (error) {
      setCloudStatus(error.message);
    }
  };

  const disconnectSupabase = async () => {
    try {
      await signOutSupabase();
      setSupabaseSession(null);
      setCloudStatus('Signed out from Supabase on this device.');
    } catch (error) {
      setCloudStatus(error.message);
    }
  };

  const views = {
    Dashboard: (
      <Dashboard
        predictions={predictions}
        state={state}
        setActiveView={setActiveView}
        addReminder={addReminder}
      />
    ),
    Calendar: <Calendar state={state} predictions={predictions} deleteEntry={deleteEntry} />,
    Log: (
      <PeriodLog
        form={periodForm}
        setForm={setPeriodForm}
        savePeriod={savePeriod}
        toggleArrayValue={toggleArrayValue}
      />
    ),
    Symptoms: (
      <SymptomsLog
        form={dailyForm}
        setForm={setDailyForm}
        saveDailyLog={saveDailyLog}
        toggleArrayValue={toggleArrayValue}
      />
    ),
    Predictions: <Predictions predictions={predictions} state={state} updatePreference={updatePreference} />,
    Temperature: (
      <HealthTracker
        config={trackerConfigs.Temperature}
        form={trackerForms.Temperature}
        logs={state.healthLogs.filter((log) => log.type === trackerConfigs.Temperature.type)}
        updateForm={(key, value) => updateTrackerForm('Temperature', key, value)}
        saveLog={(event) => saveHealthLog('Temperature', event)}
        deleteLog={(id) => deleteEntry('healthLogs', id)}
      />
    ),
    OvulationTest: (
      <HealthTracker
        config={trackerConfigs.OvulationTest}
        form={trackerForms.OvulationTest}
        logs={state.healthLogs.filter((log) => log.type === trackerConfigs.OvulationTest.type)}
        updateForm={(key, value) => updateTrackerForm('OvulationTest', key, value)}
        saveLog={(event) => saveHealthLog('OvulationTest', event)}
        deleteLog={(id) => deleteEntry('healthLogs', id)}
      />
    ),
    SexLife: (
      <HealthTracker
        config={trackerConfigs.SexLife}
        form={trackerForms.SexLife}
        logs={state.healthLogs.filter((log) => log.type === trackerConfigs.SexLife.type)}
        updateForm={(key, value) => updateTrackerForm('SexLife', key, value)}
        saveLog={(event) => saveHealthLog('SexLife', event)}
        deleteLog={(id) => deleteEntry('healthLogs', id)}
      />
    ),
    Fertility: (
      <HealthTracker
        config={trackerConfigs.Fertility}
        form={trackerForms.Fertility}
        logs={state.healthLogs.filter((log) => log.type === trackerConfigs.Fertility.type)}
        updateForm={(key, value) => updateTrackerForm('Fertility', key, value)}
        saveLog={(event) => saveHealthLog('Fertility', event)}
        deleteLog={(id) => deleteEntry('healthLogs', id)}
      />
    ),
    Weight: (
      <HealthTracker
        config={trackerConfigs.Weight}
        form={trackerForms.Weight}
        logs={state.healthLogs.filter((log) => log.type === trackerConfigs.Weight.type)}
        updateForm={(key, value) => updateTrackerForm('Weight', key, value)}
        saveLog={(event) => saveHealthLog('Weight', event)}
        deleteLog={(id) => deleteEntry('healthLogs', id)}
      />
    ),
    Sleep: (
      <HealthTracker
        config={trackerConfigs.Sleep}
        form={trackerForms.Sleep}
        logs={state.healthLogs.filter((log) => log.type === trackerConfigs.Sleep.type)}
        updateForm={(key, value) => updateTrackerForm('Sleep', key, value)}
        saveLog={(event) => saveHealthLog('Sleep', event)}
        deleteLog={(id) => deleteEntry('healthLogs', id)}
      />
    ),
    BreastExam: (
      <HealthTracker
        config={trackerConfigs.BreastExam}
        form={trackerForms.BreastExam}
        logs={state.healthLogs.filter((log) => log.type === trackerConfigs.BreastExam.type)}
        updateForm={(key, value) => updateTrackerForm('BreastExam', key, value)}
        saveLog={(event) => saveHealthLog('BreastExam', event)}
        deleteLog={(id) => deleteEntry('healthLogs', id)}
      />
    ),
    Water: (
      <HealthTracker
        config={trackerConfigs.Water}
        form={trackerForms.Water}
        logs={state.healthLogs.filter((log) => log.type === trackerConfigs.Water.type)}
        updateForm={(key, value) => updateTrackerForm('Water', key, value)}
        saveLog={(event) => saveHealthLog('Water', event)}
        deleteLog={(id) => deleteEntry('healthLogs', id)}
      />
    ),
    PregnancyTest: (
      <HealthTracker
        config={trackerConfigs.PregnancyTest}
        form={trackerForms.PregnancyTest}
        logs={state.healthLogs.filter((log) => log.type === trackerConfigs.PregnancyTest.type)}
        updateForm={(key, value) => updateTrackerForm('PregnancyTest', key, value)}
        saveLog={(event) => saveHealthLog('PregnancyTest', event)}
        deleteLog={(id) => deleteEntry('healthLogs', id)}
      />
    ),
    Diary: (
      <HealthTracker
        config={trackerConfigs.Diary}
        form={trackerForms.Diary}
        logs={state.healthLogs.filter((log) => log.type === trackerConfigs.Diary.type)}
        updateForm={(key, value) => updateTrackerForm('Diary', key, value)}
        saveLog={(event) => saveHealthLog('Diary', event)}
        deleteLog={(id) => deleteEntry('healthLogs', id)}
      />
    ),
    SkinHair: (
      <HealthTracker
        config={trackerConfigs.SkinHair}
        form={trackerForms.SkinHair}
        logs={state.healthLogs.filter((log) => log.type === trackerConfigs.SkinHair.type)}
        updateForm={(key, value) => updateTrackerForm('SkinHair', key, value)}
        saveLog={(event) => saveHealthLog('SkinHair', event)}
        deleteLog={(id) => deleteEntry('healthLogs', id)}
      />
    ),
    Medicine: (
      <HealthTracker
        config={trackerConfigs.Medicine}
        form={trackerForms.Medicine}
        logs={state.healthLogs.filter((log) => log.type === trackerConfigs.Medicine.type)}
        updateForm={(key, value) => updateTrackerForm('Medicine', key, value)}
        saveLog={(event) => saveHealthLog('Medicine', event)}
        deleteLog={(id) => deleteEntry('healthLogs', id)}
      />
    ),
    Reminders: <Reminders reminders={state.reminders} addReminder={addReminder} predictions={predictions} deleteEntry={deleteEntry} />,
    Insights: <Insights state={state} predictions={predictions} deleteEntry={deleteEntry} />,
    Settings: (
      <Settings
        state={state}
        updatePreference={updatePreference}
        updateProfile={updateProfile}
        exportData={exportData}
        backupToGmail={backupToGmail}
        cloud={{
          configured: isSupabaseConfigured,
          email: supabaseEmail,
          setEmail: setSupabaseEmail,
          session: supabaseSession,
          status: cloudStatus,
          sendMagicLink: sendSupabaseMagicLink,
          sync: syncToSupabase,
          restore: restoreFromSupabase,
          signOut: disconnectSupabase,
        }}
      />
    ),
    Privacy: <Privacy />,
  };

  if (isSupabaseConfigured && !cloudReady) {
    return (
      <div className={`app-shell ${state.preferences.theme}`} style={paletteVars}>
        <main className="content cloud-boot" id="main">
          <section className="panel">
            <p className="eyebrow">Supabase live data</p>
            <h1>Connecting to Supabase</h1>
            <p>{cloudStatus}</p>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className={`app-shell ${state.preferences.theme}`} style={paletteVars}>
      <aside className="sidebar" aria-label="Primary navigation">
        <div>
          <p className="eyebrow">{palette.emoji} Private Cycle PWA</p>
          <h1>Trielle Cycle</h1>
          <p className="name-chip">Made for {state.profile.name || 'you'} 💕</p>
        </div>
        <nav>
          {Object.keys(views).map((view) => (
            <button
              key={view}
              className={activeView === view ? 'active' : ''}
              onClick={() => setActiveView(view)}
              type="button"
            >
              {navItems[view]}
            </button>
          ))}
        </nav>
      </aside>

      <main className="content" id="main">
        {views[activeView]}
      </main>

      <nav className="bottom-nav" aria-label="Mobile navigation">
        {['Dashboard', 'Calendar', 'Log', 'Insights', 'Settings'].map((view) => (
          <button
            key={view}
            className={activeView === view ? 'active' : ''}
            onClick={() => setActiveView(view)}
            type="button"
          >
            {navItems[view]}
          </button>
        ))}
      </nav>
    </div>
  );
}

function Dashboard({ predictions, state, setActiveView, addReminder }) {
  const displayName = state.profile.name || 'Bestie';
  const latestLog = getLatestDailyLog(state);
  const carePlan = getCarePlan(predictions, latestLog);

  return (
    <section className="page hero-grid" aria-labelledby="dashboard-title">
      <div className="hero-card">
        <div className="sticker-cloud" aria-hidden="true">🌸 ✨ 🎀 🫧</div>
        <p className="eyebrow">Cycle day {predictions.cycleDay} • {predictions.confidence} accuracy</p>
        <h2 id="dashboard-title">Hi {displayName}, {predictions.daysRemaining} days to go 🩷</h2>
        <p>
          Your current phase is <strong>{predictions.phase}</strong>. Next period is estimated around{' '}
          <strong>{formatDate(predictions.nextPeriod)}</strong> using a {predictions.cycleLength}-day average.
        </p>
        <div className="quick-actions">
          <button onClick={() => setActiveView('Log')} type="button">🩷 Log period</button>
          <button onClick={() => setActiveView('Symptoms')} type="button">🌷 Log symptoms</button>
          <button onClick={() => addReminder('Period', predictions.nextPeriod)} type="button">🔔 Add alert</button>
        </div>
      </div>
      <CycleSummaryCard predictions={predictions} />
      <MissedCycleTracker predictions={predictions} setActiveView={setActiveView} />
      <DailyFeelingCard latestLog={latestLog} setActiveView={setActiveView} />
      <WellnessSuggestions carePlan={carePlan} />
      <ReminderPreview reminders={state.reminders} />
    </section>
  );
}

function MissedCycleTracker({ predictions, setActiveView }) {
  const isMissed = predictions.missedDays > 0;

  return (
    <article className={`panel cycle-alert ${isMissed ? 'missed' : ''}`}>
      <p className="eyebrow">Missed cycle tracker</p>
      <h3>{isMissed ? `${predictions.missedDays} day${predictions.missedDays === 1 ? '' : 's'} late` : 'On track'}</h3>
      <p>
        {isMissed
          ? `Your period was estimated for ${formatDate(predictions.nextPeriod)}. Log it if it started, or keep tracking how you feel each day.`
          : `Your next period is estimated around ${formatDate(predictions.nextPeriod)}.`}
      </p>
      <button type="button" onClick={() => setActiveView(isMissed ? 'Log' : 'Predictions')}>
        {isMissed ? 'Log period start' : 'View prediction'}
      </button>
    </article>
  );
}

function DailyFeelingCard({ latestLog, setActiveView }) {
  const isToday = latestLog?.date === todayIso();

  return (
    <article className="panel feeling-card">
      <p className="eyebrow">How you feel today</p>
      {latestLog ? (
        <>
          <h3>{isToday ? 'Today' : formatDate(latestLog.date)}: {getMoodEmoji(latestLog.mood)} {latestLog.mood}</h3>
          <p>Severity {latestLog.severity}/5 • {latestLog.symptoms.join(', ') || 'No symptoms logged'}</p>
          {latestLog.notes && <small>{latestLog.notes}</small>}
        </>
      ) : (
        <>
          <h3>No feeling logged yet</h3>
          <p>Add mood, symptoms, severity, cravings, sleep, or energy for today.</p>
        </>
      )}
      <button type="button" onClick={() => setActiveView('Symptoms')}>
        {isToday ? 'Update today' : 'Log today'}
      </button>
    </article>
  );
}

function WellnessSuggestions({ carePlan }) {
  return (
    <article className="panel wellness-card">
      <p className="eyebrow">Care suggestions</p>
      <h3>What to do today</h3>
      <SuggestionList title="Steps" items={carePlan.suggestions} />
      <SuggestionList title="Exercise" items={carePlan.exercises} />
      <SuggestionList title="Food" items={carePlan.foods} />
    </article>
  );
}

function SuggestionList({ title, items }) {
  return (
    <div className="suggestion-group">
      <strong>{title}</strong>
      <ul>
        {items.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </div>
  );
}

function CycleSummaryCard({ predictions }) {
  return (
    <article className="panel">
      <h3>🌙 Cycle Summary</h3>
      <div className="metric-row">
        <span>Cycle average</span>
        <strong>{predictions.cycleLength} days</strong>
      </div>
      <div className="metric-row">
        <span>Period average</span>
        <strong>{predictions.periodLength} days</strong>
      </div>
      <div className="metric-row">
        <span>Ovulation estimate</span>
        <strong>{formatDate(predictions.ovulation)}</strong>
      </div>
      <div className="phase-bar" aria-label={`Current phase: ${predictions.phase}`}>
        <span style={{ width: `${Math.min(100, (predictions.cycleDay / predictions.cycleLength) * 100)}%` }} />
      </div>
    </article>
  );
}

function ReminderPreview({ reminders }) {
  return (
    <article className="panel">
      <h3>🔔 Reminder Preview</h3>
      {reminders.slice(0, 3).map((reminder) => (
        <div className="reminder" key={reminder.id}>
          <span>{reminder.type}</span>
          <strong>{formatDate(reminder.date)}</strong>
        </div>
      ))}
    </article>
  );
}

function Calendar({ state, predictions, deleteEntry }) {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(Math.max(2026, currentYear));
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const monthStart = new Date(selectedYear, selectedMonth, 1);
  const leadingDays = monthStart.getDay();
  const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
  const days = [
    ...Array.from({ length: leadingDays }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => {
      return makeDateIso(selectedYear, selectedMonth, index + 1);
    }),
  ];
  const yearOptions = Array.from({ length: 12 }, (_, index) => 2026 + index);

  return (
    <section className="page" aria-labelledby="calendar-title">
      <PageHeader title="🗓️ Cycle Calendar" subtitle="Browse every month from 2026 onward with period days, fertile windows, and mood notes." />
      <div className="panel calendar-controls">
        <label>Year
          <select value={selectedYear} onChange={(e) => setSelectedYear(Number(e.target.value))}>
            {yearOptions.map((year) => <option value={year} key={year}>{year}</option>)}
          </select>
        </label>
        <div className="month-picker" aria-label="Months of the year">
          {monthNames.map((month, index) => (
            <button
              type="button"
              key={month}
              className={selectedMonth === index ? 'selected' : ''}
              onClick={() => setSelectedMonth(index)}
            >
              {month.slice(0, 3)}
            </button>
          ))}
        </div>
      </div>
      <h3 className="calendar-heading">{monthNames[selectedMonth]} {selectedYear}</h3>
      <div className="calendar-grid" role="grid" aria-labelledby="calendar-title" id="calendar-title">
        {days.map((date, index) => {
          if (!date) return <article className="day-card empty" key={`empty-${selectedYear}-${selectedMonth}-${index}`} aria-hidden="true" />;
          const inPeriod = state.cycles.some((cycle) => date >= cycle.startDate && date <= cycle.endDate);
          const fertile = date >= predictions.fertileStart && date <= predictions.fertileEnd;
          const ovulation = date === predictions.ovulation;
          const log = state.dailyLogs.find((entry) => entry.date === date);
          return (
            <article className={`day-card ${inPeriod ? 'period' : ''} ${fertile ? 'fertile' : ''}`} key={date}>
              <strong>{new Date(`${date}T00:00:00`).getDate()}</strong>
              {inPeriod && <span>🩷 Period</span>}
              {fertile && <span>🌼 Fertile</span>}
              {ovulation && <span>✨ Ovulation</span>}
              {log && <small>{getMoodEmoji(log.mood)} {log.mood}</small>}
            </article>
          );
        })}
      </div>
      <DeletableList
        title="🩷 Period entries"
        emptyText="No period entries yet."
        items={state.cycles}
        onDelete={(id) => deleteEntry('cycles', id)}
        renderItem={(cycle) => (
          <>
            <span>{formatDate(cycle.startDate)} - {formatDate(cycle.endDate)}</span>
            <small>{cycle.flow} flow • {cycle.mood}</small>
          </>
        )}
      />
    </section>
  );
}

function PeriodLog({ form, setForm, savePeriod, toggleArrayValue }) {
  return (
    <section className="page form-page" aria-labelledby="period-title">
      <PageHeader title="🩷 Period Logging" subtitle="Record real start/end dates. More real cycles means more accurate predictions." />
      <form className="panel form-panel" onSubmit={savePeriod} id="period-title">
        <label>Start date<input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></label>
        <label>End date<input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} /></label>
        <label>Flow intensity
          <select value={form.flow} onChange={(e) => setForm({ ...form, flow: e.target.value })}>
            <option value="light">🌸 Light</option>
            <option value="medium">🌷 Medium</option>
            <option value="heavy">🌺 Heavy</option>
          </select>
        </label>
        <ChoiceGroup items={symptomOptions} selected={form.symptoms} onToggle={(item) => toggleArrayValue(setForm, 'symptoms', item)} />
        <label>Mood
          <select value={form.mood} onChange={(e) => setForm({ ...form, mood: e.target.value })}>
            {moodOptions.map((mood) => <option value={mood.label} key={mood.label}>{mood.emoji} {mood.label}</option>)}
          </select>
        </label>
        <label>Notes<textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Tiny notes for future you ✨" /></label>
        <button type="submit">💾 Save period entry</button>
      </form>
    </section>
  );
}

function SymptomsLog({ form, setForm, saveDailyLog, toggleArrayValue }) {
  return (
    <section className="page form-page">
      <PageHeader title="🌷 Symptom & Mood Tracker" subtitle="Track your body, mood, severity, and notes day by day." />
      <form className="panel form-panel" onSubmit={saveDailyLog}>
        <label>Date<input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
        <ChoiceGroup items={symptomOptions} selected={form.symptoms} onToggle={(item) => toggleArrayValue(setForm, 'symptoms', item)} />
        <label>Mood
          <select value={form.mood} onChange={(e) => setForm({ ...form, mood: e.target.value })}>
            {moodOptions.map((mood) => <option value={mood.label} key={mood.label}>{mood.emoji} {mood.label}</option>)}
          </select>
        </label>
        <label>Severity: {form.severity}/5<input type="range" min="1" max="5" value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })} /></label>
        <label>Notes<textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Mood, cravings, sleep, skin, energy..." /></label>
        <button type="submit">💾 Save daily log</button>
      </form>
    </section>
  );
}

function HealthTracker({ config, form, logs, updateForm, saveLog, deleteLog }) {
  return (
    <section className="page form-page">
      <PageHeader title={config.title} subtitle={config.subtitle} />
      <form className="panel form-panel health-form" onSubmit={saveLog}>
        <label>Date
          <input type="date" value={form.date} onChange={(e) => updateForm('date', e.target.value)} />
        </label>
        {config.fields.map((field) => (
          <TrackerField
            key={field.key}
            field={field}
            value={form[field.key]}
            onChange={(value) => updateForm(field.key, value)}
          />
        ))}
        <label>Notes
          <textarea
            value={form.notes}
            onChange={(e) => updateForm('notes', e.target.value)}
            placeholder="Add details you want to remember..."
          />
        </label>
        <button type="submit">💾 Save {config.type}</button>
      </form>
      <DeletableList
        title={`Recent ${config.type} logs`}
        emptyText={`No ${config.type.toLowerCase()} logs yet.`}
        items={logs}
        onDelete={deleteLog}
        renderItem={(log) => (
          <>
            <span>{formatDate(log.date)} • {formatHealthLog(log, config)}</span>
            {log.notes && <small>{log.notes}</small>}
          </>
        )}
      />
    </section>
  );
}

function TrackerField({ field, value, onChange }) {
  if (field.type === 'select') {
    return (
      <label>{field.label}
        <select value={value} onChange={(e) => onChange(e.target.value)}>
          {field.options.map((option) => <option value={option} key={option}>{option}</option>)}
        </select>
      </label>
    );
  }

  if (field.type === 'textarea') {
    return (
      <label>{field.label}
        <textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder="Write here..." />
      </label>
    );
  }

  return (
    <label>{field.label}
      <div className="input-with-unit">
        <input
          type={field.type}
          min={field.min}
          max={field.max}
          step={field.step}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        {field.unit && <span>{field.unit}</span>}
      </div>
    </label>
  );
}

function Predictions({ predictions, state, updatePreference }) {
  return (
    <section className="page">
      <PageHeader title="🔮 Cycle Predictions" subtitle="Predictions use your logged history first, then your fallback settings." />
      <div className="cards">
        <PredictCard label="🩷 Next period" value={formatDate(predictions.nextPeriod)} />
        <PredictCard
          label="⏱️ Missed status"
          value={predictions.missedDays > 0 ? `${predictions.missedDays} day${predictions.missedDays === 1 ? '' : 's'} late` : 'On track'}
        />
        <PredictCard label="✨ Ovulation" value={formatDate(predictions.ovulation)} />
        <PredictCard label="🌼 Fertile window" value={`${formatDate(predictions.fertileStart)} - ${formatDate(predictions.fertileEnd)}`} />
      </div>
      <div className="panel settings-grid">
        <label>Fallback cycle length<input type="number" min="18" max="45" value={state.preferences.cycleLength} onChange={(e) => updatePreference('cycleLength', Number(e.target.value))} /></label>
        <label>Fallback period length<input type="number" min="1" max="12" value={state.preferences.periodLength} onChange={(e) => updatePreference('periodLength', Number(e.target.value))} /></label>
        <label>Luteal phase estimate<input type="number" min="10" max="16" value={state.preferences.lutealLength} onChange={(e) => updatePreference('lutealLength', Number(e.target.value))} /></label>
        <div className="accuracy-card">
          <strong>{predictions.confidence} accuracy</strong>
          <span>{predictions.historyCount} real cycle gap{predictions.historyCount === 1 ? '' : 's'} used.</span>
        </div>
      </div>
      <p className="notice">🩺 These estimates improve with consistent logs, but they are not medical advice or contraception guidance.</p>
    </section>
  );
}

function Reminders({ reminders, addReminder, predictions, deleteEntry }) {
  return (
    <section className="page">
      <PageHeader title="🔔 Reminders" subtitle="Soft alerts for period, ovulation, and care moments." />
      <div className="quick-actions">
        <button type="button" onClick={() => addReminder('🩷 Period', predictions.nextPeriod)}>Period alert</button>
        <button type="button" onClick={() => addReminder('✨ Ovulation', predictions.ovulation)}>Ovulation alert</button>
        <button type="button" onClick={() => addReminder('🧸 Self-care', todayIso())}>Custom today</button>
      </div>
      <div className="list">
        {reminders.map((reminder) => (
          <article className="panel reminder deletable-row" key={reminder.id}>
            <span>{reminder.type}</span>
            <strong>{formatDate(reminder.date)}</strong>
            <button type="button" className="delete-button" onClick={() => deleteEntry('reminders', reminder.id)}>
              Delete
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

function Insights({ state, predictions, deleteEntry }) {
  const symptomCounts = symptoms.map((symptom) => ({
    symptom,
    count: state.dailyLogs.filter((log) => log.symptoms.includes(symptom)).length,
  }));

  return (
    <section className="page">
      <PageHeader title="📊 Insights & Reports" subtitle="Cute, simple snapshots of cycles, mood, and symptom patterns." />
      <div className="cards">
        <PredictCard label="🌙 Cycle average" value={`${predictions.cycleLength} days`} />
        <PredictCard label="🩷 Cycles logged" value={state.cycles.length} />
        <PredictCard label="🌷 Daily logs" value={state.dailyLogs.length} />
        <PredictCard label="📝 Health logs" value={state.healthLogs.length} />
      </div>
      <div className="panel chart">
        {symptomCounts.map((item) => (
          <div className="bar-row" key={item.symptom}>
            <span>{getSymptomEmoji(item.symptom)} {item.symptom}</span>
            <div><i style={{ width: `${Math.max(8, item.count * 22)}%` }} /></div>
          </div>
        ))}
      </div>
      <DeletableList
        title="🌷 Daily symptom logs"
        emptyText="No daily logs yet."
        items={state.dailyLogs}
        onDelete={(id) => deleteEntry('dailyLogs', id)}
        renderItem={(log) => (
          <>
            <span>{formatDate(log.date)} • {getMoodEmoji(log.mood)} {log.mood}</span>
            <small>Severity {log.severity}/5 • {log.symptoms.join(', ') || 'No symptoms'}</small>
          </>
        )}
      />
      <DeletableList
        title="📝 Health tracker logs"
        emptyText="No health tracker logs yet."
        items={state.healthLogs}
        onDelete={(id) => deleteEntry('healthLogs', id)}
        renderItem={(log) => {
          const config = Object.values(trackerConfigs).find((item) => item.type === log.type);
          return (
            <>
              <span>{formatDate(log.date)} • {log.type}</span>
              <small>{config ? formatHealthLog(log, config) : log.notes}</small>
            </>
          );
        }}
      />
    </section>
  );
}

function DeletableList({ title, emptyText, items, onDelete, renderItem }) {
  return (
    <section className="panel delete-panel" aria-label={title}>
      <h3>{title}</h3>
      <p className="delete-hint">Delete only the entry that was logged by mistake. This updates predictions immediately.</p>
      <div className="delete-list">
        {items.length === 0 && <p className="empty-state">{emptyText}</p>}
        {items.map((item) => (
          <article className="deletable-row" key={item.id}>
            <div>{renderItem(item)}</div>
            <button type="button" className="delete-button" onClick={() => onDelete(item.id)}>
              Delete
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

function Settings({ state, updatePreference, updateProfile, exportData, backupToGmail, cloud }) {
  return (
    <section className="page">
      <PageHeader title="🎨 Personalize" subtitle="Manage profile, partner invite, language, backup, and cycle settings." />
      <div className="panel settings-grid">
        <label>Your name
          <input value={state.profile.name} onChange={(e) => updateProfile('name', e.target.value)} placeholder="Your name" />
        </label>
        <label>Date of birth
          <input type="date" value={state.profile.dateOfBirth} onChange={(e) => updateProfile('dateOfBirth', e.target.value)} />
        </label>
        <label>Language
          <select value={state.profile.language} onChange={(e) => updateProfile('language', e.target.value)}>
            <option value="English">English</option>
            <option value="Filipino">Filipino</option>
            <option value="Bisaya">Bisaya</option>
            <option value="Spanish">Spanish</option>
            <option value="French">French</option>
            <option value="Japanese">Japanese</option>
            <option value="Korean">Korean</option>
          </select>
        </label>
        <label>Theme
          <select value={state.preferences.theme} onChange={(e) => updatePreference('theme', e.target.value)}>
            <option value="light">☀️ Light</option>
            <option value="dark">🌙 Dark</option>
          </select>
        </label>
        <label>Partner name
          <input value={state.profile.partnerName} onChange={(e) => updateProfile('partnerName', e.target.value)} placeholder="Partner name" />
        </label>
        <label>Partner email invite
          <input type="email" value={state.profile.partnerEmail} onChange={(e) => updateProfile('partnerEmail', e.target.value)} placeholder="partner@gmail.com" />
        </label>
        <label>Gmail backup account
          <input type="email" value={state.profile.gmailBackup} onChange={(e) => updateProfile('gmailBackup', e.target.value)} placeholder="yourname@gmail.com" />
        </label>
        <fieldset className="palette-picker">
          <legend>Pastel color palette</legend>
          {Object.entries(palettes).map(([key, palette]) => (
            <button
              type="button"
              key={key}
              className={state.profile.palette === key ? 'selected' : ''}
              onClick={() => updateProfile('palette', key)}
            >
              <span style={{ background: `linear-gradient(135deg, ${palette.rose}, ${palette.peach}, ${palette.sage})` }} />
              {palette.emoji} {palette.name}
            </button>
          ))}
        </fieldset>
        <label className="check">
          <input type="checkbox" checked={state.preferences.reminders} onChange={(e) => updatePreference('reminders', e.target.checked)} />
          🔔 Notifications enabled
        </label>
        <button type="button" onClick={exportData}>📋 Copy data export</button>
        <button type="button" onClick={backupToGmail} disabled={!state.profile.gmailBackup}>
          📧 Backup to Gmail
        </button>
        <a
          className="settings-link"
          href={`mailto:${state.profile.partnerEmail}?subject=${encodeURIComponent('Trielle Cycle partner invite')}&body=${encodeURIComponent(`${state.profile.name || 'I'} invited you to support their cycle tracking in Trielle Cycle.`)}`}
          aria-disabled={!state.profile.partnerEmail}
          onClick={(event) => {
            if (!state.profile.partnerEmail) event.preventDefault();
          }}
        >
          💌 Invite partner
        </a>
        <p className="settings-note">
          Backups and invites open your email app. Trielle still stores data locally in this browser unless you send the backup email yourself.
        </p>
      </div>
      <section className="panel cloud-panel" aria-label="Supabase backend">
        <div>
          <p className="eyebrow">Supabase backend</p>
          <h3>
            {cloud.session
              ? cloud.session.user.email
                ? `Signed in as ${cloud.session.user.email}`
                : 'Connected with private Supabase session'
              : 'Cloud backup and restore'}
          </h3>
          <p>{cloud.status}</p>
        </div>
        <form className="cloud-form" onSubmit={cloud.sendMagicLink}>
          <label>Supabase email
            <input
              type="email"
              value={cloud.email}
              onChange={(event) => cloud.setEmail(event.target.value)}
              placeholder="yourname@gmail.com"
              disabled={!cloud.configured || Boolean(cloud.session)}
            />
          </label>
          {!cloud.session && (
            <button type="submit" disabled={!cloud.configured || !cloud.email}>
              Send sign-in link
            </button>
          )}
        </form>
        <div className="cloud-actions">
          <button type="button" onClick={cloud.sync} disabled={!cloud.session}>Sync to Supabase</button>
          <button type="button" onClick={cloud.restore} disabled={!cloud.session}>Restore from Supabase</button>
          <button type="button" onClick={cloud.signOut} disabled={!cloud.session}>Sign out</button>
        </div>
      </section>
    </section>
  );
}

function Privacy() {
  return (
    <section className="page">
      <PageHeader title="🔒 Privacy & Safety" subtitle="Cute should still be careful. Supabase sync uses your private authenticated session." />
      <div className="panel privacy-copy">
        <p>🧸 With Supabase configured, entries load from and sync to your Supabase project. Local storage is only used when Supabase is not configured.</p>
        <p>🔐 Use a device lock for stronger privacy. Supabase Row Level Security keeps each user's rows scoped to their authenticated user id.</p>
        <p>🩺 Trielle Cycle is a wellness tracker, not a diagnostic device. Consult a qualified clinician for medical concerns.</p>
      </div>
    </section>
  );
}

function ChoiceGroup({ items, selected, onToggle }) {
  return (
    <fieldset className="choice-group">
      <legend>Symptoms</legend>
      {items.map((item) => (
        <button
          type="button"
          key={item.label}
          className={selected.includes(item.label) ? 'selected' : ''}
          onClick={() => onToggle(item.label)}
          aria-pressed={selected.includes(item.label)}
        >
          {item.emoji} {item.label}
        </button>
      ))}
    </fieldset>
  );
}

function PredictCard({ label, value }) {
  return (
    <article className="panel stat">
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function PageHeader({ title, subtitle }) {
  return (
    <header className="page-header">
      <p className="eyebrow">Trielle Cycle ✨</p>
      <h2>{title}</h2>
      <p>{subtitle}</p>
    </header>
  );
}

function getSymptomEmoji(symptom) {
  return symptomOptions.find((item) => item.label === symptom)?.emoji || '🌸';
}

function getMoodEmoji(mood) {
  return moodOptions.find((item) => item.label === mood)?.emoji || '💗';
}

function formatHealthLog(log, config) {
  return config.fields
    .map((field) => {
      const value = log[field.key];
      if (!value) return null;
      return `${field.label}: ${value}${field.unit ? ` ${field.unit}` : ''}`;
    })
    .filter(Boolean)
    .join(' • ');
}

export default App;
