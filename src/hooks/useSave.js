import { useState, useEffect, useCallback, useRef } from 'react';

const SAVE_KEY = 'ship_of_theseus_saves';

const DEFAULT_SLOT = (id, num) => ({
  id,
  label: `Sauvegarde ${num}`,
  lastChapter: 1,
  lastParagraphId: null,
  unlockedObjects: [],
  mapPoints: [],
  mapLines: [],
  preferredMode: 'palimpsest',
  timestamp: null,
  progressPercent: 0
});

function loadAllSlots() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveAllSlots(slots) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(slots));
  } catch (e) {
    console.error('Save failed', e);
  }
}

export function useAllSlots() {
  const [slots, setSlots] = useState(() => loadAllSlots());

  const refreshSlots = useCallback(() => {
    setSlots(loadAllSlots());
  }, []);

  const clearSlot = useCallback((slotId) => {
    const all = loadAllSlots();
    delete all[slotId];
    saveAllSlots(all);
    setSlots({ ...all });
  }, []);

  const createSlot = useCallback((slotId, num) => {
    const all = loadAllSlots();
    const newSlot = DEFAULT_SLOT(slotId, num);
    all[slotId] = newSlot;
    saveAllSlots(all);
    setSlots({ ...all });
    return newSlot;
  }, []);

  return { slots, refreshSlots, clearSlot, createSlot };
}

export function useSave(slotId) {
  const [saveData, setSaveData] = useState(null);
  const [showSavedToast, setShowSavedToast] = useState(false);
  const autoSaveTimer = useRef(null);

  useEffect(() => {
    if (!slotId) return;
    const all = loadAllSlots();
    setSaveData(all[slotId] || null);
  }, [slotId]);

  const save = useCallback((data, silent = false) => {
    if (!slotId) return;
    const all = loadAllSlots();
    const updated = {
      ...(all[slotId] || {}),
      ...data,
      id: slotId,
      timestamp: Date.now()
    };
    all[slotId] = updated;
    saveAllSlots(all);
    setSaveData(updated);
    if (!silent) {
      setShowSavedToast(true);
      setTimeout(() => setShowSavedToast(false), 1800);
    }
    return updated;
  }, [slotId]);

  const unlockObject = useCallback((objId) => {
    if (!slotId) return;
    const all = loadAllSlots();
    const slot = all[slotId] || {};
    const unlocked = slot.unlockedObjects || [];
    if (unlocked.includes(objId)) return false;
    const updated = { ...slot, unlockedObjects: [...unlocked, objId], timestamp: Date.now() };
    all[slotId] = updated;
    saveAllSlots(all);
    setSaveData(updated);
    return true;
  }, [slotId]);

  const addMapPoint = useCallback((point) => {
    if (!slotId) return;
    const all = loadAllSlots();
    const slot = all[slotId] || {};
    const points = [...(slot.mapPoints || []), point];
    const updated = { ...slot, mapPoints: points, timestamp: Date.now() };
    all[slotId] = updated;
    saveAllSlots(all);
    setSaveData(updated);
  }, [slotId]);

  const addMapLine = useCallback((line) => {
    if (!slotId) return;
    const all = loadAllSlots();
    const slot = all[slotId] || {};
    const lines = [...(slot.mapLines || []), line];
    const updated = { ...slot, mapLines: lines, timestamp: Date.now() };
    all[slotId] = updated;
    saveAllSlots(all);
    setSaveData(updated);
  }, [slotId]);

  // Autosave every 15s
  useEffect(() => {
    if (!slotId || !saveData) return;
    autoSaveTimer.current = setInterval(() => {
      const all = loadAllSlots();
      if (all[slotId]) {
        all[slotId].timestamp = Date.now();
        saveAllSlots(all);
      }
    }, 15000);
    return () => clearInterval(autoSaveTimer.current);
  }, [slotId, saveData]);

  return { saveData, save, unlockObject, addMapPoint, addMapLine, showSavedToast };
}
