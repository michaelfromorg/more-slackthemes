// components/themes/ThemeGenerator.tsx
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useThemeAnalytics } from "@/hooks/useThemeAnalytics";
import { colorsByFrequency, paletteFromColors } from "@/lib/palette";
import { processTheme } from "@/lib/theme-utils";
import useThemeStore from "@/store/theme-store";
import { RawTheme } from "@/types/theme";
import { AlertCircle, Upload } from "lucide-react";
import { useState } from "react";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB limit

/** Reads an image's pixels, scaled down so large logos stay quick. */
function imagePixels(image: HTMLImageElement): Uint8ClampedArray {
  const scale = Math.min(1, 256 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) return new Uint8ClampedArray();
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
}

function generateSlackTheme(
  image: HTMLImageElement,
  useGradient: boolean,
): RawTheme {
  return {
    name: "Generated Theme",
    ...paletteFromColors(colorsByFrequency(imagePixels(image))),
    windowGradient: useGradient,
    darkerSidebars: false,
    tags: ["generated"],
  };
}

interface ThemeGeneratorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ThemeGenerator({ open, onOpenChange }: ThemeGeneratorProps) {
  const { trackThemeView } = useThemeAnalytics();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [useGradient, setUseGradient] = useState(false);
  const { setCurrentTheme } = useThemeStore();

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Clear the input so choosing the same file again still fires onChange.
    e.target.value = "";
    if (!file) return;

    setError(null);

    if (file.size > MAX_FILE_SIZE) {
      setError("Image size must be less than 5MB");
      return;
    }

    setIsLoading(true);

    const img = new Image();
    const reader = new FileReader();

    reader.onload = (e) => {
      img.onload = () => {
        try {
          const rawTheme = generateSlackTheme(img, useGradient);
          const newTheme = processTheme(rawTheme);

          setCurrentTheme(newTheme);
          trackThemeView(newTheme);
          onOpenChange(false);
        } catch (error) {
          console.error("Error generating theme:", error);
          setError("Failed to generate theme. Please try a different image.");
        } finally {
          setIsLoading(false);
        }
      };

      img.src = e.target?.result as string;
    };

    reader.onerror = () => {
      setError("Failed to read image file");
      setIsLoading(false);
    };

    reader.readAsDataURL(file);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Generate theme from logo</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <div className="border-2 border-dashed rounded-lg p-8 text-center">
            <label className="cursor-pointer">
              <input
                type="file"
                className="hidden"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={isLoading}
              />
              <div className="flex flex-col items-center gap-2">
                <Upload className="w-8 h-8 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  {isLoading
                    ? "Generating theme..."
                    : "Upload a logo to generate a theme"}
                </p>
              </div>
            </label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="gradient-mode"
              checked={useGradient}
              onCheckedChange={setUseGradient}
            />
            <Label htmlFor="gradient-mode">Use window gradient</Label>
          </div>

          <div className="text-xs text-muted-foreground">
            Upload your workspace logo (max 5MB) to automatically generate a
            matching Slack theme. The generator will create a theme with:
            <ul className="mt-2 list-disc list-inside">
              <li>Sidebar from the logo&apos;s main color</li>
              <li>
                Active channel, online dot and badges from its other colors
              </li>
              <li>Colors adjusted where needed so text stays readable</li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
