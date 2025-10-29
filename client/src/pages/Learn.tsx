import TopBar from "@/components/layout/TopBar";
import BottomNav from "@/components/layout/BottomNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Wind, Heart, Pill, Info, BookOpen, Activity } from "lucide-react";

export default function Learn() {
  return (
    <div className="min-h-screen bg-background pb-20">
      <TopBar title="Learn" showBack />

      <div className="max-w-md mx-auto p-4 space-y-6">
        {/* AQI Guide */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wind className="w-5 h-5 text-primary" />
              Understanding AQI
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground leading-relaxed">
              The Air Quality Index (AQI) tells you how clean or polluted your air is and what health effects might be a concern.
            </p>

            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: "#00e400" }}>
                  <span className="text-white font-mono font-medium text-sm">0-50</span>
                </div>
                <div className="flex-1">
                  <div className="font-medium text-sm">Good</div>
                  <div className="text-xs text-muted-foreground">Air quality is satisfactory</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: "#ffff00" }}>
                  <span className="text-gray-900 font-mono font-medium text-sm">51-100</span>
                </div>
                <div className="flex-1">
                  <div className="font-medium text-sm">Moderate</div>
                  <div className="text-xs text-muted-foreground">Acceptable for most people</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: "#ff7e00" }}>
                  <span className="text-white font-mono font-medium text-sm">101-150</span>
                </div>
                <div className="flex-1">
                  <div className="font-medium text-sm">Unhealthy for Sensitive Groups</div>
                  <div className="text-xs text-muted-foreground">People with asthma should reduce outdoor activity</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: "#ff0000" }}>
                  <span className="text-white font-mono font-medium text-sm">151-200</span>
                </div>
                <div className="flex-1">
                  <div className="font-medium text-sm">Unhealthy</div>
                  <div className="text-xs text-muted-foreground">Everyone may experience health effects</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: "#8f3f97" }}>
                  <span className="text-white font-mono font-medium text-sm">201-300</span>
                </div>
                <div className="flex-1">
                  <div className="font-medium text-sm">Very Unhealthy</div>
                  <div className="text-xs text-muted-foreground">Health alert: everyone may experience serious effects</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: "#7e0023" }}>
                  <span className="text-white font-mono font-medium text-sm">300+</span>
                </div>
                <div className="flex-1">
                  <div className="font-medium text-sm">Hazardous</div>
                  <div className="text-xs text-muted-foreground">Emergency conditions: everyone is affected</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Asthma Management Tips */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-red-500" />
              Asthma Management Tips
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="triggers">
                <AccordionTrigger className="text-sm">Know Your Triggers</AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground space-y-2">
                  <p>Common asthma triggers include:</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Air pollution and poor air quality</li>
                    <li>Pollen and outdoor allergens</li>
                    <li>Cold air and weather changes</li>
                    <li>Exercise (especially in cold, dry air)</li>
                    <li>Smoke, strong odors, and fumes</li>
                    <li>Indoor allergens (dust, pets, mold)</li>
                  </ul>
                  <p className="pt-2">Track your symptoms in Breezi to identify your personal triggers.</p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="medications">
                <AccordionTrigger className="text-sm">Take Medications as Prescribed</AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground space-y-2">
                  <p><strong>Controller medications:</strong> Take daily, even when feeling well. These reduce inflammation and prevent symptoms.</p>
                  <p><strong>Rescue inhalers:</strong> Use during symptoms or before exercise. If using more than 2x/week, talk to your doctor.</p>
                  <p><strong>Never stop medications</strong> without consulting your healthcare provider.</p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="action-plan">
                <AccordionTrigger className="text-sm">Follow Your Action Plan</AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground space-y-2">
                  <p>Work with your doctor to create an asthma action plan that includes:</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Daily management medications</li>
                    <li>How to recognize worsening symptoms</li>
                    <li>What to do during an asthma attack</li>
                    <li>When to seek emergency care</li>
                  </ul>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="environment">
                <AccordionTrigger className="text-sm">Control Your Environment</AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground space-y-2">
                  <ul className="list-disc list-inside space-y-1">
                    <li>Check AQI daily and plan outdoor activities accordingly</li>
                    <li>Use HEPA air filters indoors</li>
                    <li>Keep windows closed on high pollen days</li>
                    <li>Avoid outdoor exercise when AQI &gt; 100</li>
                    <li>Shower after being outdoors during high pollen</li>
                  </ul>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </CardContent>
        </Card>

        {/* Breathing Exercises */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-500" />
              Breathing Exercises
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              These techniques can help manage asthma symptoms and reduce anxiety during breathing difficulties.
            </p>

            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="pursed-lip">
                <AccordionTrigger className="text-sm">Pursed-Lip Breathing</AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground space-y-2">
                  <p>This technique helps slow your breathing and keeps airways open longer.</p>
                  <ol className="list-decimal list-inside space-y-2 mt-3">
                    <li>Relax your neck and shoulders</li>
                    <li>Breathe in through your nose for 2 counts</li>
                    <li>Purse your lips (like you're whistling)</li>
                    <li>Breathe out slowly through pursed lips for 4 counts</li>
                    <li>Repeat for 5-10 minutes</li>
                  </ol>
                  <p className="pt-2 text-xs italic">Use during exercise or when short of breath</p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="diaphragmatic">
                <AccordionTrigger className="text-sm">Diaphragmatic Breathing</AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground space-y-2">
                  <p>Also called "belly breathing" - helps strengthen your diaphragm.</p>
                  <ol className="list-decimal list-inside space-y-2 mt-3">
                    <li>Sit or lie down comfortably</li>
                    <li>Place one hand on your chest, one on your belly</li>
                    <li>Breathe in slowly through your nose (belly should rise, chest stays still)</li>
                    <li>Breathe out slowly through pursed lips</li>
                    <li>Practice for 5-10 minutes, 3-4 times daily</li>
                  </ol>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="box-breathing">
                <AccordionTrigger className="text-sm">Box Breathing (4-4-4-4)</AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground space-y-2">
                  <p>Helps reduce anxiety and improve focus during stress.</p>
                  <ol className="list-decimal list-inside space-y-2 mt-3">
                    <li>Breathe in for 4 counts</li>
                    <li>Hold your breath for 4 counts</li>
                    <li>Breathe out for 4 counts</li>
                    <li>Hold empty for 4 counts</li>
                    <li>Repeat 4-5 times</li>
                  </ol>
                  <p className="pt-2 text-xs italic">Great for calming down before using rescue inhaler</p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </CardContent>
        </Card>

        {/* Emergency Information */}
        <Card className="bg-red-500/10 border-red-500/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <Info className="w-5 h-5" />
              When to Seek Emergency Care
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm font-medium">Call 911 or go to the ER if you experience:</p>
            <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
              <li>Severe shortness of breath or wheezing</li>
              <li>Rescue inhaler not providing relief</li>
              <li>Difficulty walking or talking due to breathing</li>
              <li>Lips or fingernails turning blue/gray</li>
              <li>Chest tightness that won't go away</li>
              <li>Feeling confused or drowsy during an attack</li>
            </ul>
            <div className="pt-2">
              <Button variant="destructive" className="w-full" data-testid="button-emergency">
                <Heart className="w-4 h-4 mr-2" />
                Call Emergency Services
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Resources */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-primary" />
              Additional Resources
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <div className="font-medium mb-1">EPA AirNow</div>
              <a 
                href="https://www.airnow.gov" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary hover:underline text-xs"
              >
                www.airnow.gov
              </a>
              <p className="text-xs text-muted-foreground mt-1">Official source for air quality data</p>
            </div>
            <div>
              <div className="font-medium mb-1">Asthma and Allergy Foundation</div>
              <a 
                href="https://www.aafa.org" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary hover:underline text-xs"
              >
                www.aafa.org
              </a>
              <p className="text-xs text-muted-foreground mt-1">Education and support for asthma management</p>
            </div>
            <div>
              <div className="font-medium mb-1">CDC Asthma Information</div>
              <a 
                href="https://www.cdc.gov/asthma" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary hover:underline text-xs"
              >
                www.cdc.gov/asthma
              </a>
              <p className="text-xs text-muted-foreground mt-1">Comprehensive asthma resources</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <BottomNav />
    </div>
  );
}
