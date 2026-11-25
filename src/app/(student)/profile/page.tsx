"use client";

import { useEffect, useMemo, useState } from "react";
import { Award, Calendar, CheckCircle2, Camera } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CardSkeleton } from "@/components/shared/skeletons";
import { useTasks } from "@/context/tasks-context";
import { useAuth } from "@/context/auth-context";
import { useGroups } from "@/context/groups-context";
import { getSupabaseClient } from "@/lib/supabase/client";
import { formatSectionLabel, showsTrackField } from "@/lib/labels";

const currentStreakDays = 5;
const DEFAULT_BIO = "Balancing academics and well-being, one task at a time.";

export default function ProfilePage() {
  const supabase = useMemo(() => getSupabaseClient(), []);
  const { tasks } = useTasks();
  const { currentUser: authUser, refreshProfile } = useAuth();
  const { currentUserGroup } = useGroups();
  const completedCount = tasks.filter((t) => t.status === "Completed").length;

  const gradeSection = currentUserGroup
    ? formatSectionLabel(currentUserGroup)
    : "Not assigned yet";

  const [form, setForm] = useState({ name: "", track: "", bio: DEFAULT_BIO });
  const [memberSince, setMemberSince] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authUser) return;
    let active = true;
    supabase
      .from("profiles")
      .select("track, bio, member_since")
      .eq("id", authUser.id)
      .single()
      .then(({ data }) => {
        if (!active) return;
        setForm({
          name: authUser.name,
          track: data?.track ?? "",
          bio: data?.bio ?? DEFAULT_BIO,
        });
        setMemberSince(
          data?.member_since
            ? new Date(data.member_since).toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })
            : "",
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authUser, supabase]);

  function handleChange<K extends keyof typeof form>(key: K, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
    setSaved(false);
  }

  async function handleSave() {
    if (!authUser) return;
    setSaving(true);
    setSaveError("");
    const { error } = await supabase
      .from("profiles")
      .update({ name: form.name, track: form.track, bio: form.bio })
      .eq("id", authUser.id);
    if (error) {
      setSaving(false);
      setSaveError(error.message);
      return;
    }
    await refreshProfile();
    setSaving(false);
    setSaved(true);
  }

  const header = (
    <PageHeader
      title="Profile"
      subtitle="Manage your personal and academic information."
    />
  );

  if (loading) {
    return (
      <div className="space-y-6">
        {header}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <CardSkeleton bodyClassName="h-72" className="lg:col-span-1" />
          <CardSkeleton bodyClassName="h-72" className="lg:col-span-2" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {header}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="gap-4 lg:col-span-1">
          <CardContent className="flex flex-col items-center gap-3 px-5 py-6 text-center">
            <div className="relative">
              <Avatar className="h-20 w-20">
                <AvatarFallback className="bg-emerald-100 text-xl font-semibold text-emerald-700">
                  {authUser?.avatarInitials}
                </AvatarFallback>
              </Avatar>
              <span className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-card">
                <Camera className="h-3.5 w-3.5" />
              </span>
            </div>
            <div>
              <p className="text-base font-semibold">{form.name}</p>
              <p className="text-sm text-muted-foreground">{gradeSection}</p>
            </div>
            <Button variant="outline" size="sm">
              Change Photo
            </Button>

            <div className="mt-2 grid w-full grid-cols-1 gap-3 border-t pt-4 text-left">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                </span>
                <div>
                  <p className="text-sm font-semibold">{completedCount} tasks completed</p>
                  <p className="text-xs text-muted-foreground">All time</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100">
                  <Award className="h-4 w-4 text-amber-600" />
                </span>
                <div>
                  <p className="text-sm font-semibold">{currentStreakDays}-day streak</p>
                  <p className="text-xs text-muted-foreground">Keep it going!</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100">
                  <Calendar className="h-4 w-4 text-indigo-600" />
                </span>
                <div>
                  <p className="text-sm font-semibold">Member since</p>
                  <p className="text-xs text-muted-foreground">{memberSince}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="gap-4 lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Personal Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="profile-name">Full Name</Label>
                <Input
                  id="profile-name"
                  value={form.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="profile-email">Email</Label>
                <Input id="profile-email" type="email" value={authUser?.email ?? ""} disabled />
                <p className="text-xs text-muted-foreground">
                  Contact your adviser to change your sign-in email.
                </p>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="profile-grade">Grade &amp; Section</Label>
                <Input id="profile-grade" value={gradeSection} disabled />
                <p className="text-xs text-muted-foreground">
                  Only your adviser can change this.
                </p>
              </div>
              {/* Strands only exist in Senior High; a saved value is kept, just hidden. */}
              {showsTrackField(currentUserGroup?.gradeLevel) ? (
                <div className="space-y-1.5">
                  <Label htmlFor="profile-track">Track / Strand</Label>
                  <Input
                    id="profile-track"
                    value={form.track}
                    onChange={(e) => handleChange("track", e.target.value)}
                  />
                </div>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="profile-bio">About</Label>
              <Textarea
                id="profile-bio"
                value={form.bio}
                onChange={(e) => handleChange("bio", e.target.value)}
              />
            </div>

            <div className="flex items-center justify-end gap-3 border-t pt-4">
              {saveError ? (
                <span className="text-sm text-rose-600">{saveError}</span>
              ) : null}
              {saved && !saving ? (
                <span className="text-sm font-medium text-emerald-700">
                  Profile saved ✓
                </span>
              ) : null}
              <Button onClick={handleSave} loading={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
