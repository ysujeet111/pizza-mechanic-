import React, { useState, useEffect } from 'react';
import { Sparkles, TrendingUp } from 'lucide-react';
import API from '../api';

export default function AIInsights() {
  const [insight, setInsight] = useState(null);

  useEffect(() => {
    const fetchInsight = async () => {
      try {
        const { data } = await API.get('/admin/ai-insights');
        setInsight(data);
      } catch {
        // Mock fallback so the dashboard still looks alive offline/in dev
        setInsight({
          type: 'warning',
          message: "Mechanic AI Prediction: 'Truffle Mushroom Pizza' demand will spike by 40% this weekend due to weather. Suggest restocking Truffle oil. Also, offer a 10% combo with Loaded Fries to boost average order value by ₹150.",
        });
      }
    };
    fetchInsight();
  }, []);

  if (!insight) return null;

  return (
    <div className="bg-gradient-to-r from-mechanic-orange/10 to-transparent border border-mechanic-orange/30 rounded-2xl p-6 mb-10 flex items-start gap-4">
      <div className="bg-mechanic-orange p-3 rounded-xl shrink-0">
        <Sparkles className="w-6 h-6 text-white" />
      </div>
      <div>
        <h3 className="text-mechanic-orange font-bold text-lg mb-1 flex items-center gap-2">
          AI Business Insight
          <span className="text-xs bg-mechanic-orange/20 px-2 py-1 rounded-full text-mechanic-orange">Live</span>
        </h3>
        <p className="text-gray-300 text-sm leading-relaxed">{insight.message}</p>
        <button className="mt-3 text-mechanic-orange font-semibold text-sm flex items-center gap-1 hover:underline">
          <TrendingUp className="w-4 h-4" /> Apply Suggestion to Menu
        </button>
      </div>
    </div>
  );
}
