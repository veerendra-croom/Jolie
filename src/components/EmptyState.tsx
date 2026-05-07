import React from 'react';
import { motion } from 'motion/react';
import { MaterialIcon } from './MaterialIcon';

interface EmptyStateProps {
  icon: string;
  title: string;
  message: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, message, action }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="py-24 text-center px-6"
    >
      <div className="w-24 h-24 bg-white rounded-[40px] flex items-center justify-center mx-auto shadow-2xl ring-1 ring-amber-900/5 mb-8">
         <MaterialIcon icon={icon} size={40} className="text-amber-900/10" />
      </div>
      <div className="space-y-4 max-w-xs mx-auto">
        <h3 className="font-serif italic text-3xl text-amber-950">{title}</h3>
        <p className="font-serif italic text-xl text-amber-900/30 leading-relaxed">
          {message}
        </p>
      </div>
      {action && <div className="mt-12">{action}</div>}
    </motion.div>
  );
};
