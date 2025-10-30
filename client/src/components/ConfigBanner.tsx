import { AlertCircle, X } from "lucide-react";
import { useState, useEffect } from "react";
import { validateConfig, getConfigErrorMessage } from "@/lib/config";

export default function ConfigBanner() {
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const validation = validateConfig();
    
    if (!validation.isValid || validation.warnings.length > 0) {
      setMessage(getConfigErrorMessage(validation));
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[9999] bg-destructive text-destructive-foreground shadow-lg">
      <div className="max-w-4xl mx-auto px-4 py-3">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" data-testid="icon-config-warning" />
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm">Configuration Issue</p>
            <pre className="text-xs mt-1 whitespace-pre-wrap font-mono opacity-90">
              {message}
            </pre>
          </div>
          <button
            onClick={() => setVisible(false)}
            className="flex-shrink-0 p-1 hover:bg-destructive-foreground/10 rounded transition-colors"
            aria-label="Dismiss"
            data-testid="button-dismiss-config-banner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
