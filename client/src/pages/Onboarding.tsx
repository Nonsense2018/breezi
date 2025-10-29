import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { useAuth } from "@/contexts/AuthContext";
import { Wind, Shield, Bell, CheckCircle2 } from "lucide-react";

export default function Onboarding() {
  const [, setLocation] = useLocation();
  const { updateUserProfile } = useAuth();
  const [step, setStep] = useState(0);
  const [threshold, setThreshold] = useState(100);

  const slides = [
    {
      icon: Wind,
      title: "Welcome to Breezi",
      description: "Your personal air quality companion. We help you stay healthy by monitoring air quality and tracking asthma symptoms.",
    },
    {
      icon: Shield,
      title: "How Breezi Helps",
      description: "Get real-time AQI updates, personalized alerts when air quality drops, and insights from your symptom logs to better manage your asthma.",
    },
    {
      icon: Bell,
      title: "Privacy First",
      description: "Your health data is private and secure. We use it only to provide insights and keep you safe. You're in full control.",
    },
  ];

  const handleThresholdSetup = async () => {
    try {
      await updateUserProfile({ thresholdAqi: threshold });
      setLocation("/");
    } catch (error) {
      console.error("Failed to save threshold:", error);
    }
  };

  if (step < slides.length) {
    const slide = slides[step];
    const Icon = slide.icon;

    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-primary/10 via-background to-background">
        <Card className="w-full max-w-md">
          <CardContent className="pt-12 pb-8 space-y-6">
            <div className="flex justify-center">
              <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center">
                <Icon className="w-12 h-12 text-primary" />
              </div>
            </div>

            <div className="text-center space-y-3">
              <h2 className="text-2xl font-medium text-foreground">{slide.title}</h2>
              <p className="text-muted-foreground leading-relaxed">
                {slide.description}
              </p>
            </div>

            <div className="flex gap-2 justify-center pt-4">
              {slides.map((_, i) => (
                <div
                  key={i}
                  className={`h-2 rounded-full transition-all ${
                    i === step ? "w-8 bg-primary" : "w-2 bg-muted"
                  }`}
                />
              ))}
            </div>

            <div className="flex gap-3 pt-4">
              {step > 0 && (
                <Button
                  variant="outline"
                  onClick={() => setStep(step - 1)}
                  className="flex-1"
                  data-testid="button-back"
                >
                  Back
                </Button>
              )}
              <Button
                onClick={() => setStep(step + 1)}
                className="flex-1"
                data-testid="button-next"
              >
                {step === slides.length - 1 ? "Get Started" : "Next"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-primary/10 via-background to-background">
      <Card className="w-full max-w-md">
        <CardContent className="pt-12 pb-8 space-y-6">
          <div className="flex justify-center">
            <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center">
              <CheckCircle2 className="w-12 h-12 text-primary" />
            </div>
          </div>

          <div className="text-center space-y-3">
            <h2 className="text-2xl font-medium text-foreground">Set Your Alert Threshold</h2>
            <p className="text-muted-foreground leading-relaxed">
              Choose the AQI level at which you'd like to receive alerts. We recommend starting at 100.
            </p>
          </div>

          <div className="space-y-4 py-6">
            <div className="text-center">
              <div className="text-5xl font-mono font-medium text-primary mb-2">
                {threshold}
              </div>
              <div className="text-sm text-muted-foreground">
                {threshold <= 50 && "Good air quality"}
                {threshold > 50 && threshold <= 100 && "Moderate air quality"}
                {threshold > 100 && "Unhealthy for sensitive groups"}
              </div>
            </div>

            <Slider
              value={[threshold]}
              onValueChange={(values) => setThreshold(values[0])}
              min={50}
              max={200}
              step={10}
              className="py-4"
              data-testid="slider-threshold"
            />

            <div className="flex justify-between text-xs text-muted-foreground px-1">
              <span>50</span>
              <span>100</span>
              <span>150</span>
              <span>200</span>
            </div>
          </div>

          <Button
            onClick={handleThresholdSetup}
            className="w-full"
            data-testid="button-finish"
          >
            Finish Setup
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
