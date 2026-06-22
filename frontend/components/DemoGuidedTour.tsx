'use client';

import React, { useState, useEffect } from 'react';
import { PlayCircle, ArrowRight, X, CheckCircle2 } from 'lucide-react';

interface TourStep {
  title: string;
  description: string;
  target?: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    title: 'Welcome to Project Echo',
    description: 'This is a guided demo of an AI-powered legacy archive for the fictional Dr. Meera Raman. Click Next to continue.'
  },
  {
    title: 'Seed the Knowledge Graph',
    description: 'First, we will call our backend API to populate the database with her life events, memoirs, and relationships.'
  },
  {
    title: 'Explore the Graph',
    description: 'Navigate to the "Knowledge Graph" tab to see how her memories and connections have been mapped out automatically.'
  },
  {
    title: 'Chat with the Archive',
    description: 'Try asking the AI a question about her views on failure or her time at MIT. Notice the citations linking directly to her original voice notes.'
  },
  {
    title: 'Generate a Story',
    description: 'Switch to the "Story" tab and generate an oral biography. The AI writes a script and uses text-to-speech to tell her story.'
  },
  {
    title: 'Privacy & Control',
    description: 'Finally, visit Settings. Explore the Emergency Trustee controls, Audit Logs, and the Danger Zone for right-to-destruct features.'
  }
];

export default function DemoGuidedTour() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [isSeeding, setIsSeeding] = useState(false);
  const [seedSuccess, setSeedSuccess] = useState(false);

  useEffect(() => {
    const hasSeenTour = localStorage.getItem('echo_demo_tour');
    if (!hasSeenTour) {
      const timer = setTimeout(() => setIsOpen(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const dismissTour = () => {
    setIsOpen(false);
    localStorage.setItem('echo_demo_tour', 'true');
  };

  const nextStep = () => {
    if (currentStep < TOUR_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      dismissTour();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSeedDemo = async () => {
    setIsSeeding(true);
    try {
      const ownerId = "demo-user-" + Math.floor(Math.random() * 1000);
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/demo/seed`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ owner_id: ownerId })
      });
      if (response.ok) {
        setSeedSuccess(true);
      } else {
        console.error('Failed to seed demo data');
      }
    } catch (error) {
      console.error('Error seeding demo data:', error);
    } finally {
      setIsSeeding(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 bg-indigo-600 hover:bg-indigo-700 text-white p-3 rounded-full shadow-xl flex items-center gap-2 transition-transform hover:scale-105 z-50"
      >
        <PlayCircle size={24} />
        <span className="hidden md:inline font-medium pr-2">Start Demo Tour</span>
      </button>
    );
  }

  const step = TOUR_STEPS[currentStep];

  return (
    <div className="fixed bottom-6 right-6 w-80 sm:w-96 bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl z-50 overflow-hidden text-gray-100 flex flex-col">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-4 flex justify-between items-center">
        <h3 className="font-semibold text-white flex items-center gap-2">
          Project Echo Demo
          <span className="text-xs bg-black/20 px-2 py-1 rounded-full">{currentStep + 1} / {TOUR_STEPS.length}</span>
        </h3>
        <button onClick={dismissTour} className="text-white/80 hover:text-white">
          <X size={20} />
        </button>
      </div>
      
      <div className="p-6">
        <h4 className="text-lg font-bold mb-2 text-white">{step.title}</h4>
        <p className="text-sm text-gray-300 leading-relaxed">
          {step.description}
        </p>

        {currentStep === 1 && (
          <div className="mt-4 bg-gray-800 p-4 rounded-xl border border-gray-700 text-center">
            {seedSuccess ? (
              <div className="flex flex-col items-center gap-2 text-green-400">
                <CheckCircle2 size={32} />
                <span className="text-sm font-medium">Archive Seeded Successfully!</span>
              </div>
            ) : (
              <button
                onClick={handleSeedDemo}
                disabled={isSeeding}
                className="w-full bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white font-medium py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                {isSeeding ? 'Seeding Database...' : 'Seed Demo Archive'}
              </button>
            )}
          </div>
        )}
      </div>

      <div className="p-4 bg-gray-800/50 border-t border-gray-700 flex justify-between items-center">
        <button
          onClick={prevStep}
          disabled={currentStep === 0}
          className="text-sm text-gray-400 hover:text-white disabled:opacity-30 disabled:hover:text-gray-400 transition-colors"
        >
          Previous
        </button>
        <button
          onClick={nextStep}
          className="flex items-center gap-1 text-sm bg-white text-gray-900 px-4 py-2 rounded-lg font-medium hover:bg-gray-200 transition-colors"
        >
          {currentStep === TOUR_STEPS.length - 1 ? 'Finish Tour' : 'Next'}
          {currentStep < TOUR_STEPS.length - 1 && <ArrowRight size={16} />}
        </button>
      </div>
    </div>
  );
}
