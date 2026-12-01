import React, { useState } from 'react';

interface Props {
  onComplete: (name: string) => void;
}

export const OnboardingNameModal: React.FC<Props> = ({ onComplete }) => {
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete(name.trim() || 'Aspirant');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-white dark:bg-[#111113] border border-[#E2E8F0] dark:border-[#27272A] rounded-lg p-6 space-y-4"
      >
        <div>
          <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#FAFAFA]">
            Personalize Your Workspace
          </h2>
          <p className="text-xs text-[#64748B] dark:text-[#A1A1AA] mt-1">
            Enter your name to display on your SSC CGL 2027 Command Center.
          </p>
        </div>

        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter your name"
          autoFocus
          className="w-full px-3 py-2 text-sm rounded-md border border-[#E2E8F0] dark:border-[#27272A] bg-[#F8F9FA] dark:bg-[#09090B] text-[#0F172A] dark:text-[#FAFAFA]"
        />

        <button
          type="submit"
          className="w-full py-2 text-xs font-medium rounded-md bg-[#111827] dark:bg-[#FAFAFA] text-white dark:text-[#09090B]"
        >
          Launch Command Center
        </button>
      </form>
    </div>
  );
};
