"use client";

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Icon,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Toolbar,
} from "@feedo/ui";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { useState } from "react";
import { ProfileSettings } from "@/components/settings/profile-settings";
import { DeleteAccount } from "@/components/settings/delete-account";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("profile");
  const [theme, setTheme] = useState("dark");
  const [aiProvider, setAiProvider] = useState<"local" | "api">("local");
  const [telemetryEnabled, setTelemetryEnabled] = useState(false);

  const handleThemeChange = (newTheme: string) => {
    setTheme(newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
    localStorage.setItem("theme", newTheme);
  };

  const handleSignOut = async () => {
    await signOut({ callbackUrl: "/" });
  };

  return (
    <div className="flex h-screen flex-col">
      <Toolbar className="justify-between">
        <div className="flex items-center gap-2">
          <Link href="/home">
            <Icon name="ArrowLeft" size={20} />
          </Link>
          <h1 className="text-lg font-semibold">Settings</h1>
        </div>
      </Toolbar>

      <div className="flex-1 overflow-auto">
        <div className="mx-auto max-w-4xl p-4">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="w-full justify-start">
              <TabsTrigger value="profile" active={activeTab === "profile"}>
                <Icon name="User" size={16} className="mr-2" />
                Profile
              </TabsTrigger>
              <TabsTrigger value="account" active={activeTab === "account"}>
                <Icon name="UserCircle" size={16} className="mr-2" />
                Account
              </TabsTrigger>
              <TabsTrigger value="ai" active={activeTab === "ai"}>
                <Icon name="Sparkle" size={16} className="mr-2" />
                AI
              </TabsTrigger>
              <TabsTrigger value="sync" active={activeTab === "sync"}>
                <Icon name="ArrowsClockwise" size={16} className="mr-2" />
                Sync
              </TabsTrigger>
              <TabsTrigger value="rules" active={activeTab === "rules"}>
                <Icon name="FunnelSimple" size={16} className="mr-2" />
                Rules
              </TabsTrigger>
              <TabsTrigger value="privacy" active={activeTab === "privacy"}>
                <Icon name="ShieldCheck" size={16} className="mr-2" />
                Privacy
              </TabsTrigger>
              <TabsTrigger value="general" active={activeTab === "general"}>
                <Icon name="Gear" size={16} className="mr-2" />
                General
              </TabsTrigger>
            </TabsList>

            <TabsContent value="profile" className="space-y-4 mt-6">
              <ProfileSettings />
            </TabsContent>

            <TabsContent value="account" className="space-y-4 mt-6">
              <DeleteAccount />
            </TabsContent>

            <TabsContent value="ai" className="space-y-4 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>AI Summaries</CardTitle>
                  <CardDescription>Configure how article summaries are generated</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="text-sm font-medium">Summary Provider</div>
                    <div className="flex gap-2">
                      <Button
                        variant={aiProvider === "local" ? "default" : "outline"}
                        onClick={() => setAiProvider("local")}
                      >
                        Local (WebGPU)
                      </Button>
                      <Button
                        variant={aiProvider === "api" ? "default" : "outline"}
                        onClick={() => setAiProvider("api")}
                      >
                        API
                      </Button>
                    </div>
                    {aiProvider === "local" && (
                      <p className="text-sm text-muted-foreground">
                        Uses your device for private, offline summaries
                      </p>
                    )}
                  </div>

                  {aiProvider === "api" && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label htmlFor="apiProvider" className="text-sm font-medium">
                          API Provider
                        </label>
                        <select
                          id="apiProvider"
                          className="w-full rounded-md border border-input bg-background px-3 py-2"
                        >
                          <option value="openai">OpenAI</option>
                          <option value="anthropic">Anthropic</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label htmlFor="apiKey" className="text-sm font-medium">
                          API Key
                        </label>
                        <input
                          id="apiKey"
                          type="password"
                          placeholder="Your API key"
                          className="w-full rounded-md border border-input bg-background px-3 py-2"
                        />
                        <p className="text-xs text-muted-foreground">
                          Your API key is stored locally and never uploaded without your explicit
                          action
                        </p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="sync" className="space-y-4 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Sync Devices</CardTitle>
                  <CardDescription>Manage devices synced to your account</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="rounded-lg border border-border p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Icon name="Laptop" size={24} />
                          <div>
                            <div className="font-medium">Web Browser</div>
                            <div className="text-sm text-muted-foreground">
                              Last synced: Just now
                            </div>
                          </div>
                        </div>
                        <Button variant="outline" size="sm">
                          This Device
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Sync Settings</CardTitle>
                  <CardDescription>Configure synchronization behavior</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">Auto Sync</div>
                      <div className="text-sm text-muted-foreground">
                        Automatically sync every 5 minutes
                      </div>
                    </div>
                    <input type="checkbox" defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">Background Sync</div>
                      <div className="text-sm text-muted-foreground">
                        Sync in the background when offline
                      </div>
                    </div>
                    <input type="checkbox" defaultChecked />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="rules" className="space-y-4 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Automation Rules</CardTitle>
                  <CardDescription>
                    Create rules to automatically organize and filter articles
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <Button>
                      <Icon name="Plus" size={16} className="mr-2" />
                      Create Rule
                    </Button>
                    <div className="text-sm text-muted-foreground">No rules configured yet</div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="privacy" className="space-y-4 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Privacy Settings</CardTitle>
                  <CardDescription>Control what data is collected and shared</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">Telemetry</div>
                      <div className="text-sm text-muted-foreground">
                        Share anonymous usage data to help improve Feedo
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={telemetryEnabled}
                      onChange={(e) => setTelemetryEnabled(e.target.checked)}
                    />
                  </div>

                  <div className="rounded-lg border border-border p-4 space-y-2">
                    <div className="flex items-center gap-2">
                      <Icon name="Info" size={16} />
                      <span className="text-sm font-medium">What we collect</span>
                    </div>
                    {telemetryEnabled ? (
                      <ul className="text-sm text-muted-foreground space-y-1 ml-6">
                        <li>App version and platform</li>
                        <li>Feature usage statistics</li>
                        <li>Performance metrics</li>
                      </ul>
                    ) : (
                      <p className="text-sm text-muted-foreground ml-6">
                        No data is collected when telemetry is disabled
                      </p>
                    )}
                  </div>

                  <Button variant="outline" size="sm">
                    View Privacy Policy
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Data Management</CardTitle>
                  <CardDescription>Manage your personal data</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button variant="outline">
                    <Icon name="Download" size={16} className="mr-2" />
                    Export Data
                  </Button>
                  <Button variant="destructive">
                    <Icon name="Trash" size={16} className="mr-2" />
                    Delete Account
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="general" className="space-y-4 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Appearance</CardTitle>
                  <CardDescription>Customize the look and feel</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="text-sm font-medium">Theme</div>
                    <div className="flex gap-2">
                      <Button
                        variant={theme === "light" ? "default" : "outline"}
                        onClick={() => handleThemeChange("light")}
                      >
                        Light
                      </Button>
                      <Button
                        variant={theme === "dark" ? "default" : "outline"}
                        onClick={() => handleThemeChange("dark")}
                      >
                        Dark
                      </Button>
                      <Button
                        variant={theme === "auto" ? "default" : "outline"}
                        onClick={() => handleThemeChange("auto")}
                      >
                        Auto
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>About</CardTitle>
                  <CardDescription>Application information</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Version</span>
                    <span>1.0.0</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Build</span>
                    <span>2025.10.12</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Account</CardTitle>
                  <CardDescription>Manage your account</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button variant="outline" onClick={handleSignOut}>
                    Sign Out
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
