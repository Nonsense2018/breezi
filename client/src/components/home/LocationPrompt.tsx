import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MapPin, Loader2 } from "lucide-react";

interface LocationPromptProps {
  open: boolean;
  onSubmit: (zip: string) => void;
  onCancel?: () => void;
  loading?: boolean;
  error?: string | null;
}

export default function LocationPrompt({
  open,
  onSubmit,
  onCancel,
  loading = false,
  error = null,
}: LocationPromptProps) {
  const [zip, setZip] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (zip.trim().length >= 5) {
      onSubmit(zip.trim());
    }
  };

  const handleZipChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Only allow numbers and limit to 5 digits
    const value = e.target.value.replace(/\D/g, "").slice(0, 5);
    setZip(value);
  };

  return (
    <Dialog open={open} onOpenChange={onCancel}>
      <DialogContent className="sm:max-w-md" data-testid="dialog-location-prompt">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-primary" />
            Enter Your Location
          </DialogTitle>
          <DialogDescription>
            We need your location to show air quality data. Please enter your ZIP code.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="zip">ZIP Code</Label>
            <Input
              id="zip"
              type="text"
              inputMode="numeric"
              placeholder="Enter 5-digit ZIP code"
              value={zip}
              onChange={handleZipChange}
              disabled={loading}
              autoFocus
              data-testid="input-zip-code"
              className={error ? "border-destructive" : ""}
            />
            {error && (
              <p className="text-sm text-destructive" data-testid="text-zip-error">
                {error}
              </p>
            )}
          </div>

          <div className="flex gap-2 justify-end">
            {onCancel && (
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={loading}
                data-testid="button-cancel-zip"
              >
                Cancel
              </Button>
            )}
            <Button
              type="submit"
              disabled={loading || zip.length < 5}
              data-testid="button-submit-zip"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Finding Location...
                </>
              ) : (
                "Continue"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
