import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getMyMessages, Message } from '../api/payrollApi';
import LoadingSpinner from '../components/LoadingSpinner';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const MyMessagesPage: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    getMyMessages()
      .then((r) => setMessages(r.data))
      .catch(() => toast.error('Failed to load messages'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">💬 Salary Notifications</h1>

      {loading ? <LoadingSpinner text="Loading messages…" /> : (
        <div className="space-y-4">
          {messages.length === 0 && (
            <div className="text-center py-16 text-gray-400 dark:text-gray-500">No notifications yet.</div>
          )}
          {messages.map((m) => (
            <div key={m.id} className="bg-white dark:bg-gray-800 rounded-2xl border border-green-200 dark:border-green-800 shadow-sm p-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-green-700 dark:text-green-400 bg-green-100 dark:bg-green-900/30 px-2 py-0.5 rounded-full">
                  ✅ Salary Credited
                </span>
                <span className="text-xs text-gray-400 dark:text-gray-500">
                  {MONTHS[m.month - 1]} {m.year} · {new Date(m.createdAt).toLocaleDateString()}
                </span>
              </div>
              <pre className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap font-sans leading-relaxed">{m.message}</pre>
            </div>
          ))}
        </div>
      )}
    </main>
  );
};

export default MyMessagesPage;
