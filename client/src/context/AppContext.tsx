import React, { createContext, useContext, useState, useCallback } from "react";
import { initialAppState } from "@shared/mockData";
import type { AppState, PinnedItem, RecentItem, StarredItem, AISuggestion } from "@shared/schema";

interface AppContextType extends AppState {
  // State setters
  setHoveredItemId: (id: string | undefined) => void;
  setSelectedItemId: (id: string | undefined) => void;
  setGlancePanelOpen: (open: boolean) => void;
  
  // Actions
  pinItem: (item: RecentItem | StarredItem) => void;
  unpinItem: (itemId: string) => void;
  reorderPinnedItems: (items: PinnedItem[]) => void;
  reorderStarredItems: (items: StarredItem[]) => void;
  starItem: (item: RecentItem | PinnedItem) => void;
  unstarItem: (itemId: string) => void;
  dismissAISuggestion: (suggestionId: string) => void;
  acceptAISuggestion: (suggestionId: string) => void;
  updateJiraIssue: (issueId: string, updates: any) => void;
  copyItemLink: (item: any) => void;
  trackActivity: (action: string, itemId: string, itemType: "jira-issue" | "confluence-page") => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [appState, setAppState] = useState<AppState>(initialAppState);

  const setHoveredItemId = useCallback((id: string | undefined) => {
    setAppState(prev => ({ ...prev, hoveredItemId: id }));
  }, []);

  const setSelectedItemId = useCallback((id: string | undefined) => {
    setAppState(prev => ({ ...prev, selectedItemId: id }));
  }, []);

  const setGlancePanelOpen = useCallback((open: boolean) => {
    setAppState(prev => ({ ...prev, glancePanelOpen: open }));
  }, []);

  const pinItem = useCallback((item: RecentItem | StarredItem) => {
    const newPin: PinnedItem = {
      id: `pin-${Date.now()}`,
      type: item.type,
      data: item.data,
      pinnedAt: new Date().toISOString(),
      pinnedBy: appState.currentUser.id,
      lastAccessed: new Date().toISOString(),
      accessCount: 1,
      position: appState.pinnedItems.length,
    };

    setAppState(prev => ({
      ...prev,
      pinnedItems: [...prev.pinnedItems, newPin],
    }));
  }, [appState.currentUser.id, appState.pinnedItems.length]);

  const unpinItem = useCallback((itemId: string) => {
    setAppState(prev => ({
      ...prev,
      pinnedItems: prev.pinnedItems.filter(item => item.id !== itemId),
    }));
  }, []);

  const reorderPinnedItems = useCallback((items: PinnedItem[]) => {
    const reorderedItems = items.map((item, index) => ({
      ...item,
      position: index,
    }));
    
    setAppState(prev => ({
      ...prev,
      pinnedItems: reorderedItems,
    }));
  }, []);

  const reorderStarredItems = useCallback((items: StarredItem[]) => {
    const reorderedItems = items.map((item, index) => ({
      ...item,
      position: index,
    }));
    
    setAppState(prev => ({
      ...prev,
      starredItems: reorderedItems,
    }));
  }, []);

  const starItem = useCallback((item: RecentItem | PinnedItem) => {
    const newStar: StarredItem = {
      id: `star-${Date.now()}`,
      type: item.type,
      data: item.data,
      starredAt: new Date().toISOString(),
      starredBy: appState.currentUser.id,
      position: appState.starredItems.length,
    };

    setAppState(prev => ({
      ...prev,
      starredItems: [...prev.starredItems, newStar],
    }));
  }, [appState.currentUser.id, appState.starredItems.length]);

  const unstarItem = useCallback((itemId: string) => {
    setAppState(prev => ({
      ...prev,
      starredItems: prev.starredItems.filter(item => item.id !== itemId),
    }));
  }, []);

  const dismissAISuggestion = useCallback((suggestionId: string) => {
    setAppState(prev => ({
      ...prev,
      aiSuggestions: prev.aiSuggestions.map(suggestion =>
        suggestion.id === suggestionId
          ? { ...suggestion, dismissed: true }
          : suggestion
      ),
    }));
  }, []);

  const acceptAISuggestion = useCallback((suggestionId: string) => {
    const suggestion = appState.aiSuggestions.find(s => s.id === suggestionId);
    if (!suggestion) return;

    if (suggestion.type === "pin-suggestion") {
      const recentItem = appState.recentItems.find(item => item.id === suggestion.itemId);
      if (recentItem) {
        pinItem(recentItem);
      }
    } else if (suggestion.type === "cleanup-suggestion") {
      unpinItem(suggestion.itemId);
    }

    dismissAISuggestion(suggestionId);
  }, [appState.aiSuggestions, appState.recentItems, pinItem, unpinItem, dismissAISuggestion]);

  const updateJiraIssue = useCallback((issueId: string, updates: any) => {
    setAppState(prev => ({
      ...prev,
      pinnedItems: prev.pinnedItems.map(item => 
        item.type === "jira-issue" && item.data.id === issueId
          ? { ...item, data: { ...item.data, ...updates } }
          : item
      ),
      recentItems: prev.recentItems.map(item => 
        item.type === "jira-issue" && item.data.id === issueId
          ? { ...item, data: { ...item.data, ...updates } }
          : item
      ),
      starredItems: prev.starredItems.map(item => 
        item.type === "jira-issue" && item.data.id === issueId
          ? { ...item, data: { ...item.data, ...updates } }
          : item
      ),
    }));
  }, []);

  const copyItemLink = useCallback((item: any) => {
    if (item.data && item.data.link) {
      navigator.clipboard.writeText(item.data.link);
    }
  }, []);

  const trackActivity = useCallback((action: string, itemId: string, itemType: "jira-issue" | "confluence-page") => {
    const newActivity = {
      id: `activity-${Date.now()}`,
      itemId,
      itemType,
      action: action as any,
      timestamp: new Date().toISOString(),
      userId: appState.currentUser.id,
    };

    setAppState(prev => ({
      ...prev,
      activities: [newActivity, ...prev.activities.slice(0, 99)], // Keep last 100 activities
    }));
  }, [appState.currentUser.id]);

  const contextValue: AppContextType = {
    ...appState,
    setHoveredItemId,
    setSelectedItemId,
    setGlancePanelOpen,
    pinItem,
    unpinItem,
    reorderPinnedItems,
    reorderStarredItems,
    starItem,
    unstarItem,
    dismissAISuggestion,
    acceptAISuggestion,
    updateJiraIssue,
    copyItemLink,
    trackActivity,
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};