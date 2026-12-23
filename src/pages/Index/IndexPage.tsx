import { useEffect } from "react";

import { useNavigate } from "react-router-dom";

import { useAuth } from "@/contexts/AuthContext";

import { CTASection } from "./CTASection";
import { FeatureCards } from "./FeatureCards";
import { FloatingShapes } from "./FloatingShapes";
import { HeroSection } from "./HeroSection";

export const Index = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate("/dashboard");
    }
  }, [user, navigate]);

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 dark:bg-neutral-900 dark:text-neutral-50 font-sans relative overflow-hidden">
      <FloatingShapes />

      <div className="container mx-auto px-4 py-20 relative z-10">
        <div className="max-w-5xl mx-auto">
          <HeroSection />
          <FeatureCards />
          <CTASection />
        </div>
      </div>
    </div>
  );
};
