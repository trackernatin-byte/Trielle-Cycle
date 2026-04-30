import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export async function getSupabaseSession() {
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

export async function signInWithEmail(email) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: window.location.origin,
    },
  });
  if (error) throw error;
}

export async function signInAnonymously() {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase.auth.signInAnonymously();
  if (error) throw error;
  return data.session;
}

export async function signOutSupabase() {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function saveCloudState(userId, appState) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase
    .from('cycle_backups')
    .upsert({
      user_id: userId,
      app_state: appState,
      updated_at: new Date().toISOString(),
    });
  if (error) throw error;
}

export async function loadCloudState(userId) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase
    .from('cycle_backups')
    .select('app_state, updated_at')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

const healthTableMap = {
  Temperature: {
    table: 'temperature_logs',
    dateColumn: 'log_date',
    toRow: (log, userId) => ({
      user_id: userId,
      log_date: log.date,
      temperature: log.temperature || null,
      time_taken: log.time || null,
      condition: log.condition || null,
      notes: log.notes || null,
    }),
    fromRow: (row) => ({
      id: row.id,
      type: 'Temperature',
      date: row.log_date,
      temperature: row.temperature ? String(row.temperature) : '',
      time: row.time_taken || '',
      condition: row.condition || '',
      notes: row.notes || '',
    }),
  },
  'Ovulation test': {
    table: 'ovulation_tests',
    dateColumn: 'test_date',
    toRow: (log, userId) => ({
      user_id: userId,
      test_date: log.date,
      result: log.result || null,
      brand: log.brand || null,
      notes: log.notes || null,
    }),
    fromRow: (row) => ({
      id: row.id,
      type: 'Ovulation test',
      date: row.test_date,
      result: row.result || '',
      brand: row.brand || '',
      notes: row.notes || '',
    }),
  },
  'Sex life': {
    table: 'sex_life_logs',
    dateColumn: 'log_date',
    toRow: (log, userId) => ({
      user_id: userId,
      log_date: log.date,
      activity: log.activity || null,
      protection: log.protection || null,
      comfort: log.comfort || null,
      notes: log.notes || null,
    }),
    fromRow: (row) => ({
      id: row.id,
      type: 'Sex life',
      date: row.log_date,
      activity: row.activity || '',
      protection: row.protection || '',
      comfort: row.comfort || '',
      notes: row.notes || '',
    }),
  },
  Fertility: {
    table: 'fertility_logs',
    dateColumn: 'log_date',
    toRow: (log, userId) => ({
      user_id: userId,
      log_date: log.date,
      mucus: log.mucus || null,
      libido: log.libido || null,
      ovulation_pain: log.ovulationPain || null,
      notes: log.notes || null,
    }),
    fromRow: (row) => ({
      id: row.id,
      type: 'Fertility',
      date: row.log_date,
      mucus: row.mucus || '',
      libido: row.libido || '',
      ovulationPain: row.ovulation_pain || '',
      notes: row.notes || '',
    }),
  },
  Weight: {
    table: 'weight_logs',
    dateColumn: 'log_date',
    toRow: (log, userId) => ({
      user_id: userId,
      log_date: log.date,
      weight: log.weight || null,
      bloating: log.bloating || null,
      notes: log.notes || null,
    }),
    fromRow: (row) => ({
      id: row.id,
      type: 'Weight',
      date: row.log_date,
      weight: row.weight ? String(row.weight) : '',
      bloating: row.bloating || '',
      notes: row.notes || '',
    }),
  },
  Sleep: {
    table: 'sleep_logs',
    dateColumn: 'log_date',
    toRow: (log, userId) => ({
      user_id: userId,
      log_date: log.date,
      hours: log.hours || null,
      quality: log.quality || null,
      notes: log.notes || null,
    }),
    fromRow: (row) => ({
      id: row.id,
      type: 'Sleep',
      date: row.log_date,
      hours: row.hours ? String(row.hours) : '',
      quality: row.quality || '',
      notes: row.notes || '',
    }),
  },
  'Breast self exam': {
    table: 'breast_exam_logs',
    dateColumn: 'exam_date',
    toRow: (log, userId) => ({
      user_id: userId,
      exam_date: log.date,
      completed: log.completed || null,
      changes: log.changes || null,
      notes: log.notes || null,
    }),
    fromRow: (row) => ({
      id: row.id,
      type: 'Breast self exam',
      date: row.exam_date,
      completed: row.completed || '',
      changes: row.changes || '',
      notes: row.notes || '',
    }),
  },
  'Drink water': {
    table: 'water_logs',
    dateColumn: 'log_date',
    toRow: (log, userId) => ({
      user_id: userId,
      log_date: log.date,
      cups: log.cups || null,
      hydration: log.hydration || null,
      notes: log.notes || null,
    }),
    fromRow: (row) => ({
      id: row.id,
      type: 'Drink water',
      date: row.log_date,
      cups: row.cups ? String(row.cups) : '',
      hydration: row.hydration || '',
      notes: row.notes || '',
    }),
  },
  'Pregnancy test': {
    table: 'pregnancy_tests',
    dateColumn: 'test_date',
    toRow: (log, userId) => ({
      user_id: userId,
      test_date: log.date,
      result: log.result || null,
      timing: log.timing || null,
      brand: log.brand || null,
      notes: log.notes || null,
    }),
    fromRow: (row) => ({
      id: row.id,
      type: 'Pregnancy test',
      date: row.test_date,
      result: row.result || '',
      timing: row.timing || '',
      brand: row.brand || '',
      notes: row.notes || '',
    }),
  },
  Diary: {
    table: 'diary_entries',
    dateColumn: 'entry_date',
    toRow: (log, userId) => ({
      user_id: userId,
      entry_date: log.date,
      title: log.title || null,
      entry: log.entry || null,
      notes: log.notes || null,
    }),
    fromRow: (row) => ({
      id: row.id,
      type: 'Diary',
      date: row.entry_date,
      title: row.title || '',
      entry: row.entry || '',
      notes: row.notes || '',
    }),
  },
  'Skin and hair': {
    table: 'skin_hair_logs',
    dateColumn: 'log_date',
    toRow: (log, userId) => ({
      user_id: userId,
      log_date: log.date,
      skin: log.skin || null,
      hair: log.hair || null,
      routine: log.routine || null,
      notes: log.notes || null,
    }),
    fromRow: (row) => ({
      id: row.id,
      type: 'Skin and hair',
      date: row.log_date,
      skin: row.skin || '',
      hair: row.hair || '',
      routine: row.routine || '',
      notes: row.notes || '',
    }),
  },
  Medicine: {
    table: 'medicine_logs',
    dateColumn: 'log_date',
    toRow: (log, userId) => ({
      user_id: userId,
      log_date: log.date,
      name: log.name || null,
      dose: log.dose || null,
      status: log.status || null,
      time_taken: log.time || null,
      notes: log.notes || null,
    }),
    fromRow: (row) => ({
      id: row.id,
      type: 'Medicine',
      date: row.log_date,
      name: row.name || '',
      dose: row.dose || '',
      status: row.status || '',
      time: row.time_taken || '',
      notes: row.notes || '',
    }),
  },
};

async function replaceRows(table, userId, rows) {
  const deleteResult = await supabase.from(table).delete().eq('user_id', userId);
  if (deleteResult.error) throw deleteResult.error;
  if (!rows.length) return;
  const insertResult = await supabase.from(table).insert(rows);
  if (insertResult.error) throw insertResult.error;
}

export async function saveNormalizedState(userId, appState) {
  if (!supabase) throw new Error('Supabase is not configured.');

  const profile = appState.profile || {};
  const preferences = appState.preferences || {};
  const profileResult = await supabase.from('profiles').upsert({
    user_id: userId,
    name: profile.name || null,
    date_of_birth: profile.dateOfBirth || null,
    language: profile.language || 'English',
    partner_name: profile.partnerName || null,
    partner_email: profile.partnerEmail || null,
    gmail_backup: profile.gmailBackup || null,
    palette: profile.palette || 'blush',
    theme: preferences.theme || 'light',
    cycle_length: preferences.cycleLength || 28,
    period_length: preferences.periodLength || 5,
    luteal_length: preferences.lutealLength || 14,
    reminders_enabled: preferences.reminders ?? true,
  });
  if (profileResult.error) throw profileResult.error;

  await replaceRows(
    'cycles',
    userId,
    (appState.cycles || []).map((cycle) => ({
      user_id: userId,
      start_date: cycle.startDate,
      end_date: cycle.endDate,
      flow: cycle.flow || null,
      symptoms: cycle.symptoms || [],
      mood: cycle.mood || null,
      notes: cycle.notes || null,
    }))
  );

  await replaceRows(
    'daily_logs',
    userId,
    (appState.dailyLogs || []).map((log) => ({
      user_id: userId,
      log_date: log.date,
      symptoms: log.symptoms || [],
      mood: log.mood || null,
      severity: log.severity || null,
      notes: log.notes || null,
    }))
  );

  await replaceRows(
    'reminders',
    userId,
    (appState.reminders || []).map((reminder) => ({
      user_id: userId,
      type: reminder.type,
      reminder_date: reminder.date,
      enabled: reminder.enabled ?? true,
    }))
  );

  await replaceRows(
    'partner_invites',
    userId,
    profile.partnerEmail
      ? [
          {
            user_id: userId,
            partner_name: profile.partnerName || null,
            partner_email: profile.partnerEmail,
            status: 'draft',
          },
        ]
      : []
  );

  for (const config of Object.values(healthTableMap)) {
    const rows = (appState.healthLogs || [])
      .filter((log) => log.type && healthTableMap[log.type]?.table === config.table)
      .map((log) => config.toRow(log, userId));
    await replaceRows(config.table, userId, rows);
  }
}

export async function loadNormalizedState(userId) {
  if (!supabase) throw new Error('Supabase is not configured.');

  const profileQuery = supabase.from('profiles').select('*').eq('user_id', userId).maybeSingle();
  const cyclesQuery = supabase.from('cycles').select('*').eq('user_id', userId).order('start_date', { ascending: false });
  const dailyLogsQuery = supabase.from('daily_logs').select('*').eq('user_id', userId).order('log_date', { ascending: false });
  const remindersQuery = supabase.from('reminders').select('*').eq('user_id', userId).order('reminder_date', { ascending: true });
  const healthQueries = Object.values(healthTableMap).map((config) =>
    supabase.from(config.table).select('*').eq('user_id', userId).order(config.dateColumn, { ascending: false })
  );

  const [profileResult, cyclesResult, dailyLogsResult, remindersResult, ...healthResults] = await Promise.all([
    profileQuery,
    cyclesQuery,
    dailyLogsQuery,
    remindersQuery,
    ...healthQueries,
  ]);

  const results = [profileResult, cyclesResult, dailyLogsResult, remindersResult, ...healthResults];
  const failed = results.find((result) => result.error);
  if (failed) throw failed.error;

  const healthLogs = healthResults.flatMap((result, index) => {
    const config = Object.values(healthTableMap)[index];
    return (result.data || []).map(config.fromRow);
  });

  const hasModuleData = Boolean(
    profileResult.data ||
      cyclesResult.data?.length ||
      dailyLogsResult.data?.length ||
      remindersResult.data?.length ||
      healthLogs.length
  );

  if (!hasModuleData) return null;

  return {
    profile: profileResult.data
      ? {
          name: profileResult.data.name || '',
          dateOfBirth: profileResult.data.date_of_birth || '',
          language: profileResult.data.language || 'English',
          partnerName: profileResult.data.partner_name || '',
          partnerEmail: profileResult.data.partner_email || '',
          gmailBackup: profileResult.data.gmail_backup || '',
          palette: profileResult.data.palette || 'blush',
        }
      : undefined,
    preferences: profileResult.data
      ? {
          cycleLength: profileResult.data.cycle_length || 28,
          periodLength: profileResult.data.period_length || 5,
          lutealLength: profileResult.data.luteal_length || 14,
          theme: profileResult.data.theme || 'light',
          reminders: profileResult.data.reminders_enabled ?? true,
        }
      : undefined,
    cycles: (cyclesResult.data || []).map((cycle) => ({
      id: cycle.id,
      startDate: cycle.start_date,
      endDate: cycle.end_date,
      flow: cycle.flow || '',
      symptoms: cycle.symptoms || [],
      mood: cycle.mood || '',
      notes: cycle.notes || '',
    })),
    dailyLogs: (dailyLogsResult.data || []).map((log) => ({
      id: log.id,
      date: log.log_date,
      symptoms: log.symptoms || [],
      mood: log.mood || '',
      severity: log.severity || 1,
      notes: log.notes || '',
    })),
    reminders: (remindersResult.data || []).map((reminder) => ({
      id: reminder.id,
      type: reminder.type,
      date: reminder.reminder_date,
      enabled: reminder.enabled,
    })),
    healthLogs,
  };
}
