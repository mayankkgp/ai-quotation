import React, { useState, useEffect, useMemo } from 'react';
import { getOrCreateQuotationData } from '../../utils/quoteGenerator';
import { useHistoryOverlay } from './mobileHooks';
import { MobileHeader } from './MobileHeader';
import { MobileDrawer } from './MobileDrawer';
import { MobileHomePage } from './MobileHomePage';
import { MobileChatView } from './MobileChatView';
import { MobileQuotationView } from './MobileQuotationView';

/**
 * MobileWorkspace Orchestrator Component
 * Document-scrollable, browser-friendly mobile UI (< 1024px) with:
 * - Natural page scroll for Safari/Chrome address-bar auto-collapse
 * - Browser Back / edge-swipe navigation between Quotations and Chat
 * - Zero impact on the desktop (>= 1024px) layout
 */
export function MobileWorkspace({
  isNewChat,
  activeTitle,
  activeQuoteId,
  historyItems,
  messages,
  isSending,
  isProcessing,
  isSessionLoading,
  currentLoadingPhrase,
  restoredCheckpointId,
  authState,
  onAuthChange,
  onSelectChat,
  onDeleteChat,
  onRenameChat,
  onTogglePinChat,
  onNewChat,
  onUpdateTitle,
  onSendMessage,
  onRestoreCheckpoint
}) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' | 'quotes'

  // Reset to Chat tab and scroll to top whenever starting a fresh new chat
  useEffect(() => {
    if (isNewChat) {
      setActiveTab('chat');
      window.scrollTo({ top: 0 });
    }
  }, [isNewChat]);

  // Pressing browser Back while viewing Quotations returns cleanly to Chat
  useHistoryOverlay(
    !isNewChat && activeTab === 'quotes',
    () => setActiveTab('chat'),
    'quotes_tab'
  );

  // Scroll to top when opening Quotations so filters & Stock section are immediately visible
  useEffect(() => {
    if (!isNewChat && activeTab === 'quotes') {
      window.scrollTo({ top: 0 });
    }
  }, [activeTab, isNewChat]);

  // Synchronously resolve quotation data for the active session
  const quoteData = useMemo(() => {
    if (isNewChat || isProcessing || isSessionLoading || !messages || messages.length === 0) {
      return null;
    }
    return getOrCreateQuotationData(activeQuoteId);
  }, [activeQuoteId, messages?.length, isNewChat, isProcessing, isSessionLoading]);

  const quoteSummary = useMemo(() => {
    const stockCount = quoteData?.stockCards?.length || 0;
    const noosCount = quoteData?.noosCards?.length || 0;
    const mtoCount = quoteData?.mtoQuotes?.length || 0;
    return {
      stockCount,
      noosCount,
      mtoCount,
      total: stockCount + noosCount + mtoCount
    };
  }, [quoteData]);

  const handleMobileSendMessage = (text) => {
    setActiveTab('chat');
    onSendMessage(text);
  };

  const handleMobileSelectChat = (quoteId) => {
    setActiveTab('chat');
    onSelectChat(quoteId);
  };

  return (
    <div className="w-full min-h-[100dvh] flex flex-col bg-white">
      {/* Slim Sticky Mobile Top Bar + Chat/Quotations Switcher */}
      <MobileHeader
        isNewChat={isNewChat}
        title={activeTitle}
        quoteId={activeQuoteId}
        onOpenDrawer={() => setIsDrawerOpen(true)}
        onNewChat={onNewChat}
        onUpdateTitle={onUpdateTitle}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        totalMatchesCount={quoteSummary.total}
        isProcessing={isProcessing}
        isSessionLoading={isSessionLoading}
        authState={authState}
      />

      {/* Primary Mobile Content Area */}
      {isNewChat ? (
        <MobileHomePage onSendMessage={handleMobileSendMessage} />
      ) : activeTab === 'chat' ? (
        <MobileChatView
          messages={messages}
          isSending={isSending}
          isProcessing={isProcessing}
          isSessionLoading={isSessionLoading}
          currentLoadingPhrase={currentLoadingPhrase}
          onSendMessage={handleMobileSendMessage}
          onRestore={onRestoreCheckpoint}
          restoredCheckpointId={restoredCheckpointId}
          onOpenQuotes={() => setActiveTab('quotes')}
          quoteSummary={quoteSummary}
        />
      ) : (
        <MobileQuotationView
          activeQuoteId={activeQuoteId}
          authState={authState}
          quoteData={quoteData}
          isProcessing={isProcessing}
          isSessionLoading={isSessionLoading}
        />
      )}

      {/* Slide-Over Mobile History & Account Drawer */}
      <MobileDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        historyItems={historyItems}
        activeQuoteId={activeQuoteId}
        onSelectChat={handleMobileSelectChat}
        onDeleteChat={onDeleteChat}
        onRenameChat={onRenameChat}
        onTogglePinChat={onTogglePinChat}
        onNewChat={onNewChat}
        authState={authState}
        onAuthChange={onAuthChange}
      />
    </div>
  );
}
