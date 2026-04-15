import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import { getMessagesApi } from '../services/messageService';
import MessageThread from '../components/MessageThread';

export default function MessagesPage() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const [searchParams] = useSearchParams();
  const initialPartner = searchParams.get('partner');
  const [conversations, setConversations] = useState([]);
  const [selectedPartner, setSelectedPartner] = useState(initialPartner || null);
  const [selectedPartnerName, setSelectedPartnerName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMessagesApi()
      .then(({ data }) => {
        setConversations(data.data);
        if (initialPartner && data.data.length > 0) {
          const conv = data.data.find((c) => c.partnerId === initialPartner);
          if (conv) {
            const name = isAr
              ? conv.partner?.businessProfile?.companyNameAr || conv.partner?.businessProfile?.companyName || `${conv.partner?.firstName} ${conv.partner?.lastName}`
              : conv.partner?.businessProfile?.companyName || `${conv.partner?.firstName} ${conv.partner?.lastName}`;
            setSelectedPartnerName(name);
          }
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSelectConversation = (conv) => {
    setSelectedPartner(conv.partnerId);
    const name = isAr
      ? conv.partner?.businessProfile?.companyNameAr || conv.partner?.businessProfile?.companyName || `${conv.partner?.firstName} ${conv.partner?.lastName}`
      : conv.partner?.businessProfile?.companyName || `${conv.partner?.firstName} ${conv.partner?.lastName}`;
    setSelectedPartnerName(name);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
          <MessageSquare size={20} className="text-primary-600" />
        </div>
        <h1 className="text-xl font-heading font-bold">{t('messages.title')}</h1>
      </div>

      <div className="bg-white rounded-[20px] overflow-hidden" style={{ height: 'calc(100vh - 200px)' }}>
        <div className="flex h-full">
          {/* Conversation list */}
          <div className="w-80 border-r border-gray-100 overflow-y-auto">
            <div className="p-4 border-b border-gray-100">
              <h3 className="font-heading font-bold text-sm">{t('messages.conversations')}</h3>
            </div>
            {loading ? (
              <div className="text-center py-10 text-sm text-gray-400">{t('common.loading')}</div>
            ) : conversations.length === 0 ? (
              <div className="text-center py-10 text-sm text-gray-400">{t('messages.noConversations')}</div>
            ) : (
              conversations.map((conv) => {
                const name = isAr
                  ? conv.partner?.businessProfile?.companyNameAr || conv.partner?.businessProfile?.companyName || `${conv.partner?.firstName} ${conv.partner?.lastName}`
                  : conv.partner?.businessProfile?.companyName || `${conv.partner?.firstName} ${conv.partner?.lastName}`;
                return (
                  <button
                    key={conv.partnerId}
                    onClick={() => handleSelectConversation(conv)}
                    className={`w-full text-start px-4 py-3 hover:bg-gray-50 transition border-b border-gray-50 ${
                      selectedPartner === conv.partnerId ? 'bg-primary-50' : ''
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <p className="font-medium text-sm truncate">{name}</p>
                      {conv.unreadCount > 0 && (
                        <span className="bg-primary-600 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5 truncate">{conv.lastMessage?.content}</p>
                  </button>
                );
              })
            )}
          </div>

          {/* Message thread */}
          <div className="flex-1">
            {selectedPartner ? (
              <MessageThread partnerId={selectedPartner} partnerName={selectedPartnerName} />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                {t('messages.noMessages')}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
