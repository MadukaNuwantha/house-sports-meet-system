"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ImageUp, Palette, RotateCcw, Trash2 } from "lucide-react";
import { useApp } from "@/lib/store";
import { brandFrom, brandStyle, contrast, extractPalette, type BrandColours } from "@/lib/brand";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/dialog";
import { Input } from "@/components/ui/misc";
import { SchoolLogo } from "@/components/ui/school-logo";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { house } from "@/components/ui/house";
import { OUR_HOUSE } from "@/lib/mock-data";

const MAX_BYTES = 1024 * 1024;
const TYPES = ["image/png", "image/jpeg", "image/svg+xml", "image/webp"];
/** With no crest colour chosen, the house colour is used. */
const DEFAULT_COLOUR = house(OUR_HOUSE).colour;

export function HouseProfileCard() {
  const { profile, setProfile, theme } = useApp();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(profile.houseName);
  const [schoolName, setSchoolName] = useState(profile.schoolName);
  const [logo, setLogo] = useState<string | null>(profile.logo);
  const [brand, setBrand] = useState<BrandColours | null>(profile.brand ?? null);
  const [palette, setPalette] = useState<string[]>([]);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);

  // Read the logo's colours whenever the logo changes.
  useEffect(() => {
    let cancelled = false;
    if (!logo) {
      Promise.resolve().then(() => !cancelled && setPalette([]));
    } else {
      extractPalette(logo).then((p) => !cancelled && setPalette(p));
    }
    return () => {
      cancelled = true;
    };
  }, [logo]);

  const nameError = !name.trim() ? "Enter the house name." : null;
  const schoolError = !schoolName.trim() ? "Enter the school's name." : null;
  const dirty = name !== profile.houseName || schoolName !== profile.schoolName || logo !== profile.logo || brand?.base !== profile.brand?.base;

  function pick(file: File | undefined) {
    if (!file) return;
    if (!TYPES.includes(file.type)) return setLogoError("Use a PNG, JPG, SVG or WebP image.");
    if (file.size > MAX_BYTES) return setLogoError("Crest must be 1 MB or smaller.");
    setLogoError(null);
    const reader = new FileReader();
    reader.onload = async () => {
      const src = reader.result as string;
      setLogo(src);
      // Suggest the crest's main colour as the action colour.
      const p = await extractPalette(src);
      setBrand(p[0] ? brandFrom(p[0]) : null);
    };
    reader.readAsDataURL(file);
  }

  function save(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (nameError || schoolError) return;
    setProfile({ houseName: name.trim(), schoolName: schoolName.trim(), logo, brand });
    toast("House profile updated", "Saved in this browser for now.");
  }

  const swatches = [...new Set(palette)];
  const preview = brandStyle(brand, theme === "dark");

  return (
    <Card className="lg:col-span-2">
      <CardHeader title="House profile" />
      <CardBody>
        <form onSubmit={save} noValidate className="flex flex-col gap-6 sm:flex-row sm:items-start">
          <div className="flex flex-col items-center gap-3">
            <div className="flex size-28 items-center justify-center rounded-xl border border-dashed border-border bg-muted p-2">
              <SchoolLogo size={96} logo={logo} name={name || profile.houseName} />
            </div>
            <div className="flex gap-2">
              <Button type="button" className="h-11 sm:h-8" onClick={() => fileRef.current?.click()}>
                <ImageUp className="size-4" /> {logo ? "Change" : "Upload crest"}
              </Button>
              {logo && (
                <Button type="button" variant="ghost" className="h-11 sm:h-8 px-2 hover:text-red-600" aria-label="Remove crest" onClick={() => setLogo(null)}>
                  <Trash2 className="size-4" />
                </Button>
              )}
            </div>
            <input ref={fileRef} type="file" accept={TYPES.join(",")} hidden onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
            {logoError ? <p className="max-w-40 text-center text-xs text-red-600">{logoError}</p> : <p className="text-xs text-fg-subtle">PNG, JPG, SVG · max 1 MB</p>}
          </div>

          <div className="min-w-0 flex-1 space-y-5">
            <div className="grid max-w-xl gap-4 sm:grid-cols-2">
              <Field label="House name" error={touched ? nameError : null} hint="e.g. Oswald">
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="House name" className="w-full" />
              </Field>
              <Field label="School name" error={touched ? schoolError : null} hint="Shown under the house name.">
                <Input value={schoolName} onChange={(e) => setSchoolName(e.target.value)} placeholder="e.g. St. Example's College" className="w-full" />
              </Field>
            </div>

            <div>
              <p className="mb-1 flex items-center gap-1.5 text-sm text-fg-muted"><Palette className="size-4" /> Action colour</p>
              <p className="mb-3 text-xs text-fg-subtle">
                {swatches.length ? "Colours found in your crest. Used for buttons, links and highlights across the system and the landing page." : "Upload the house crest and its colours will appear here."}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {swatches.map((c, i) => {
                  const on = brand?.base === c;
                  return (
                    <button
                      type="button"
                      key={c}
                      onClick={() => setBrand(brandFrom(c))}
                      aria-pressed={on}
                      aria-label={`Use ${c}${i === 0 ? " (main colour)" : ""}`}
                      title={c}
                      className={cn("relative flex size-10 items-center justify-center rounded-full border-2 transition", on ? "scale-110 border-fg" : "border-border hover:scale-105")}
                      style={{ background: c }}
                    >
                      {on && <Check className="size-4" style={{ color: contrast(c, "#ffffff") >= 3 ? "#fff" : "#000" }} />}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setBrand(null)}
                  aria-pressed={!brand}
                  className={cn("flex h-10 items-center gap-1.5 rounded-full border-2 px-3 text-xs font-medium transition", !brand ? "border-fg text-fg" : "border-border text-fg-muted hover:text-fg")}
                >
                  <span className="size-4 rounded-full" style={{ background: DEFAULT_COLOUR }} /> House colour
                  {!brand && <Check className="size-3.5" />}
                </button>
              </div>
              {brand && brand.light !== brand.base && (
                <p className="mt-2 text-xs text-fg-muted">This colour is quite light, so a slightly darker shade is used to keep text readable.</p>
              )}
            </div>

            {/* Live preview with the chosen colour */}
            <div className="rounded-xl border border-border bg-page p-4" style={preview}>
              <p className="mb-3 text-xs font-medium tracking-wider text-fg-subtle uppercase">Preview</p>
              <div className="flex flex-wrap items-center gap-3">
                <SchoolLogo size={32} logo={logo} name={name || profile.houseName} />
                <span className="font-semibold text-fg">{(name.trim() || "House") + " House"}</span>
                <span className="ml-auto rounded-lg bg-accent-soft px-3 py-1.5 text-sm font-medium text-accent">Dashboard</span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <span className="inline-flex h-9 items-center rounded-lg bg-accent px-3.5 text-sm font-medium text-accent-fg">Save results</span>
                <span className="text-sm text-accent underline-offset-2 hover:underline">View all</span>
                <span className="rounded-md bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent">3</span>
                <div className="h-1.5 w-32 overflow-hidden rounded-full bg-muted"><div className="h-full w-2/3 rounded-full bg-accent" /></div>
              </div>
            </div>

            <div className="flex gap-2">
              <Button type="submit" variant="primary" disabled={!dirty}>Save</Button>
              {dirty && (
                <Button type="button" onClick={() => { setName(profile.houseName); setSchoolName(profile.schoolName); setLogo(profile.logo); setBrand(profile.brand ?? null); setLogoError(null); }}>
                  <RotateCcw className="size-4" /> Discard changes
                </Button>
              )}
            </div>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}
