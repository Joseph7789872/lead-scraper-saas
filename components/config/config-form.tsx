"use client";

import { useEffect } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { toast } from "sonner";
import { Loader2, KeyRound, Sparkles, Send } from "lucide-react";
import {
  saveConfigAction,
  type ConfigActionResult,
} from "@/app/(app)/config/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { UserConfig } from "@/lib/types";

function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending && <Loader2 className="h-4 w-4 animate-spin" />}
      Save settings
    </Button>
  );
}

function KeyInput({
  name,
  label,
  hint,
  saved,
}: {
  name: keyof UserConfig;
  label: string;
  hint: string;
  saved: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        name={name}
        type="password"
        autoComplete="off"
        placeholder={saved ? "•••••••• saved — type to replace" : "Paste your key"}
      />
      <p className="text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

const selectClass =
  "flex h-10 w-full rounded-lg border border-input bg-white px-3 text-sm";

export function ConfigForm({
  config,
  saved,
}: {
  config: UserConfig;
  // which keys already have a stored value (we never send secrets to the client)
  saved: Record<string, boolean>;
}) {
  const [state, formAction] = useFormState<ConfigActionResult, FormData>(
    saveConfigAction,
    { ok: false }
  );

  useEffect(() => {
    if (state.ok) toast.success("Settings saved");
    else if (state.error) toast.error(state.error);
  }, [state]);

  return (
    <form action={formAction} className="space-y-6">
      {/* Lead source */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-muted-foreground" /> Lead source
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <KeyInput
            name="apollo_key"
            label="Apollo.io API key"
            hint="Finds leads AND verified emails in one call — powers the whole scrape."
            saved={saved.apollo_key}
          />
        </CardContent>
      </Card>

      {/* AI personalization */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-muted-foreground" /> AI personalization
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="ai_provider">AI provider</Label>
            <select
              id="ai_provider"
              name="ai_provider"
              defaultValue={config.ai_provider}
              className={selectClass}
            >
              <option value="anthropic">Anthropic (Claude)</option>
              <option value="openai">OpenAI</option>
            </select>
            <p className="text-xs text-muted-foreground">
              Which model writes each prospect&apos;s first line. We use the key
              for the provider you pick.
            </p>
          </div>
          <KeyInput
            name="anthropic_key"
            label="Anthropic API key"
            hint="Used when AI provider is Anthropic."
            saved={saved.anthropic_key}
          />
          <KeyInput
            name="openai_key"
            label="OpenAI API key"
            hint="Used when AI provider is OpenAI."
            saved={saved.openai_key}
          />

          <div className="space-y-1.5">
            <Label htmlFor="first_line_prompt">First-line prompt</Label>
            <Textarea
              id="first_line_prompt"
              name="first_line_prompt"
              rows={5}
              defaultValue={config.first_line_prompt}
            />
            <p className="text-xs text-muted-foreground">
              Instructions the AI uses to write each prospect&apos;s opening line.
            </p>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-border p-3">
            <div>
              <Label htmlFor="use_web_context">Use web context</Label>
              <p className="text-xs text-muted-foreground">
                Pull each company&apos;s website/context to sharpen personalization.
              </p>
            </div>
            <Switch
              id="use_web_context"
              name="use_web_context"
              defaultChecked={config.use_web_context}
            />
          </div>
        </CardContent>
      </Card>

      {/* Email sequencer */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Send className="h-4 w-4 text-muted-foreground" /> Email sequencer
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="sequencer_provider">Sequencer</Label>
            <select
              id="sequencer_provider"
              name="sequencer_provider"
              defaultValue={config.sequencer_provider}
              className={selectClass}
            >
              <option value="instantly">Instantly</option>
              <option value="smartlead">Smartlead</option>
            </select>
            <p className="text-xs text-muted-foreground">
              Where &ldquo;Push to campaign&rdquo; sends your leads. We use the
              key for the tool you pick.
            </p>
          </div>
          <KeyInput
            name="instantly_key"
            label="Instantly API key"
            hint="Used when sequencer is Instantly."
            saved={saved.instantly_key}
          />
          <KeyInput
            name="smartlead_key"
            label="Smartlead API key"
            hint="Used when sequencer is Smartlead."
            saved={saved.smartlead_key}
          />
        </CardContent>
      </Card>

      <p className="rounded-lg bg-secondary px-3 py-2 text-xs text-muted-foreground">
        Keys are encrypted at rest. Leave a field blank to keep its current value.
        No keys? The app runs in demo mode with realistic sample data.
      </p>

      <div className="flex justify-end">
        <SaveButton />
      </div>
    </form>
  );
}
