"use client";

import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Dialog, Icon } from "@feedo/ui";
import { signOut } from "next-auth/react";
import { useState } from "react";

export function DeleteAccount() {
  const [showDialog, setShowDialog] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  const handleDeleteAccount = async () => {
    if (confirmation !== "DELETE MY ACCOUNT") {
      setError("Please type exactly: DELETE MY ACCOUNT");
      return;
    }

    setIsDeleting(true);
    setError("");

    try {
      const response = await fetch("/api/user/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmation }),
      });

      if (response.ok) {
        // Clear local IndexedDB
        if ("indexedDB" in window) {
          try {
            indexedDB.deleteDatabase("FeedoDB");
          } catch (e) {
            console.error("Failed to delete IndexedDB:", e);
          }
        }

        // Clear localStorage
        localStorage.clear();

        // Sign out and redirect
        await signOut({ callbackUrl: "/?deleted=true" });
      } else {
        const data = await response.json();
        setError(data.error || "Failed to delete account");
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
      console.error("Delete account error:", err);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="text-destructive">Danger Zone</CardTitle>
          <CardDescription>Irreversible and destructive actions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-4">
            <div className="flex items-start gap-3">
              <Icon name="Warning" size={20} className="text-destructive flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-destructive mb-2">Delete Account</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Once you delete your account, there is no going back. This will permanently delete:
                </p>
                <ul className="text-sm text-muted-foreground space-y-1 mb-4 list-disc list-inside">
                  <li>All your feeds and subscriptions</li>
                  <li>All saved articles and read history</li>
                  <li>All folders and organization</li>
                  <li>All automation rules</li>
                  <li>Your user profile and preferences</li>
                </ul>
                <Button
                  variant="destructive"
                  onClick={() => setShowDialog(true)}
                >
                  <Icon name="Trash" size={16} className="mr-2" />
                  Delete Account
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {showDialog && (
        <Dialog open={showDialog} onClose={() => {
          setShowDialog(false);
          setConfirmation("");
          setError("");
        }}>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-destructive/10 p-2">
                <Icon name="Warning" size={24} className="text-destructive" />
              </div>
              <h2 className="text-xl font-bold">Delete Account</h2>
            </div>

            <p className="text-muted-foreground">
              This action <strong>cannot be undone</strong>. All your data will be permanently removed from our servers.
            </p>

            <div className="space-y-2">
              <label htmlFor="confirmation" className="text-sm font-medium">
                Type <span className="font-mono font-bold">DELETE MY ACCOUNT</span> to confirm
              </label>
              <input
                id="confirmation"
                type="text"
                value={confirmation}
                onChange={(e) => {
                  setConfirmation(e.target.value);
                  setError("");
                }}
                placeholder="DELETE MY ACCOUNT"
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-destructive"
                autoComplete="off"
              />
            </div>

            {error && (
              <div className="rounded-lg bg-destructive/10 border border-destructive/50 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setShowDialog(false);
                  setConfirmation("");
                  setError("");
                }}
                disabled={isDeleting}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDeleteAccount}
                disabled={isDeleting || confirmation !== "DELETE MY ACCOUNT"}
                className="flex-1"
              >
                {isDeleting ? "Deleting..." : "Delete Forever"}
              </Button>
            </div>
          </div>
        </Dialog>
      )}
    </>
  );
}

