import React, { createContext, useContext, useState, useEffect } from "react";

export interface ApplicantState {
  email: string;
  fullName: string;
  phone: string;
  countryCode: string;
  countryName: string;
  currencyCode: string;
  
  // Fan Card state
  fanCardId: string;
  fanCardTier: "PREMIUM" | "STANDARD" | "VIP" | "ELITE" | "ROYAL";
  fanCardStatus: string;
  
  // Meet & Greet selection
  selectedCelebrityId: string;
  selectedCelebrityName: string;
  selectedCelebrityCategory: string;
  meetAndGreetTier: "PREMIUM" | "STANDARD" | "VIP";
  
  // Active application reference
  currentReferenceId: string;
}

interface ApplicationContextType extends ApplicantState {
  setEmail: (email: string) => void;
  setApplicantDetails: (details: Partial<ApplicantState>) => void;
  setCountry: (code: string, name: string, currency: string) => void;
  setFanCard: (id: string, tier: "PREMIUM" | "STANDARD" | "VIP" | "ELITE" | "ROYAL", status: string) => void;
  setCelebrity: (id: string, name: string, category: string) => void;
  setReferenceId: (ref: string) => void;
  setMeetAndGreetTier: (tier: "PREMIUM" | "STANDARD" | "VIP") => void;
  clearState: () => void;
}

const defaultState: ApplicantState = {
  email: "",
  fullName: "",
  phone: "",
  countryCode: "US",
  countryName: "United States",
  currencyCode: "USD",
  fanCardId: "",
  fanCardTier: "PREMIUM",
  fanCardStatus: "",
  selectedCelebrityId: "",
  selectedCelebrityName: "",
  selectedCelebrityCategory: "",
  meetAndGreetTier: "PREMIUM",
  currentReferenceId: "",
};

const ApplicationContext = createContext<ApplicationContextType | null>(null);

export const ApplicationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<ApplicantState>(() => {
    try {
      const saved = localStorage.getItem("celebrity_meet_applicant_state");
      if (saved) return { ...defaultState, ...JSON.parse(saved) };
    } catch (e) {
      // ignore
    }
    return defaultState;
  });

  useEffect(() => {
    try {
      localStorage.setItem("celebrity_meet_applicant_state", JSON.stringify(state));
    } catch (e) {
      // ignore
    }
  }, [state]);

  const setEmail = (email: string) => setState(prev => ({ ...prev, email }));
  const setApplicantDetails = (details: Partial<ApplicantState>) => setState(prev => ({ ...prev, ...details }));
  const setCountry = (countryCode: string, countryName: string, currencyCode: string) =>
    setState(prev => ({ ...prev, countryCode, countryName, currencyCode }));
  const setFanCard = (fanCardId: string, fanCardTier: "PREMIUM" | "STANDARD" | "VIP" | "ELITE" | "ROYAL", fanCardStatus: string) =>
    setState(prev => ({ ...prev, fanCardId, fanCardTier, fanCardStatus }));
  const setCelebrity = (selectedCelebrityId: string, selectedCelebrityName: string, selectedCelebrityCategory: string) =>
    setState(prev => ({ ...prev, selectedCelebrityId, selectedCelebrityName, selectedCelebrityCategory }));
  const setReferenceId = (currentReferenceId: string) => setState(prev => ({ ...prev, currentReferenceId }));
  const setMeetAndGreetTier = (meetAndGreetTier: "PREMIUM" | "STANDARD" | "VIP") => setState(prev => ({ ...prev, meetAndGreetTier }));
  const clearState = () => setState(defaultState);

  return (
    <ApplicationContext.Provider
      value={{
        ...state,
        setEmail,
        setApplicantDetails,
        setCountry,
        setFanCard,
        setCelebrity,
        setReferenceId,
        setMeetAndGreetTier,
        clearState,
      }}
    >
      {children}
    </ApplicationContext.Provider>
  );
};

export function useApplication() {
  const context = useContext(ApplicationContext);
  if (!context) {
    throw new Error("useApplication must be used within an ApplicationProvider");
  }
  return context;
}
