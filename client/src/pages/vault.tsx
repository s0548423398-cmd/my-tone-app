import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  Briefcase, User, Users, Heart, Star, Building,
  GraduationCap, Home, Coffee, Globe, Shield, Lightbulb,
  MessageCircle, Target, Award, Bookmark,
  Plus, Trash2, ArrowRight, Save, X, Rocket, PenLine,
  type LucideIcon,
} from "lucide-react";
import {
  type ContextProfile, type ContextFields,
  FIELD_LABELS, FIELD_PLACEHOLDERS, PROFILE_ICONS,
  createProfile, loadProfiles, addProfile, updateProfile, deleteProfile, emptyFields,
} from "@/lib/context-vault";

const iconMap: Record<string, LucideIcon> = {
  Briefcase, User, Users, Heart, Star, Building,
  GraduationCap, Home, Coffee, Globe, Shield, Lightbulb,
  MessageCircle, Target, Award, Bookmark,
};

export default function Vault() {
  const [, setLocation] = useLocation();
  const [profiles, setProfiles] = useState<ContextProfile[]>([]);
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null);
  const [editingFields, setEditingFields] = useState<ContextFields>(emptyFields());
  const [editingName, setEditingName] = useState("");
  const [editingIcon, setEditingIcon] = useState("Briefcase");
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [isNew, setIsNew] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const { toast } = useToast();

  const handleUseProfile = (profileId: string) => {
    setLocation(`/?vaultProfile=${profileId}`);
  };

  useEffect(() => {
    setProfiles(loadProfiles());
  }, []);

  const selectedProfile = profiles.find(p => p.id === selectedProfileId);

  const handleSelectProfile = (profile: ContextProfile) => {
    setSelectedProfileId(profile.id);
    setEditingFields({ ...profile.fields });
    setEditingName(profile.name);
    setEditingIcon(profile.icon);
    setIsNew(false);
    setHasChanges(false);
  };

  const handleNewProfile = () => {
    setSelectedProfileId(null);
    setEditingFields(emptyFields());
    setEditingName("");
    setEditingIcon("Briefcase");
    setIsNew(true);
    setHasChanges(false);
  };

  const handleFieldChange = (key: keyof ContextFields, value: string) => {
    setEditingFields(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const handleSave = () => {
    if (!editingName.trim()) {
      toast({ title: "שם חסר", description: "יש לתת שם לתיבה", variant: "destructive" });
      return;
    }
    if (isNew) {
      const newProfile = createProfile(editingName.trim(), editingIcon);
      newProfile.fields = { ...editingFields };
      const updated = addProfile(newProfile);
      setProfiles(updated);
      setSelectedProfileId(newProfile.id);
      setIsNew(false);
      toast({ title: "נשמר!", description: `התיבה "${editingName}" נוצרה בהצלחה` });
    } else if (selectedProfileId) {
      const updated = updateProfile(selectedProfileId, {
        name: editingName.trim(),
        icon: editingIcon,
        fields: { ...editingFields },
      });
      setProfiles(updated);
      toast({ title: "נשמר!", description: "התיבה עודכנה בהצלחה" });
    }
    setHasChanges(false);
  };

  const handleDelete = (id: string) => {
    const updated = deleteProfile(id);
    setProfiles(updated);
    if (selectedProfileId === id) {
      setSelectedProfileId(null);
      setIsNew(false);
    }
    toast({ title: "נמחק", description: "התיבה נמחקה" });
  };

  const handleBack = () => {
    setSelectedProfileId(null);
    setIsNew(false);
    setHasChanges(false);
  };

  const showEditor = isNew || selectedProfileId;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-[#0A5C99] dark:text-blue-400" data-testid="title-vault">
          התיבה שלי
        </h2>
        <p className="text-sm text-muted-foreground mt-2">
          שמרו תיבות עם מידע רקע מפורט ליצירת טקסטים מדויקים ואישיים יותר
        </p>
      </div>

      {!showEditor ? (
        <div>
          <div className="flex items-center justify-between mb-6 gap-2 flex-wrap">
            <span className="text-sm font-semibold text-foreground">
              {profiles.length > 0 ? `${profiles.length} תיבות שמורות` : "אין תיבות עדיין"}
            </span>
            <Button
              onClick={handleNewProfile}
              className="bg-[#0A5C99] text-white border-[#0A5C99]"
              data-testid="button-new-profile"
            >
              <Plus className="h-4 w-4 ml-1" />
              תיבה חדשה
            </Button>
          </div>

          {profiles.length === 0 && (
            <Card className="p-8 text-center">
              <Shield className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                צרו את התיבה הראשונה שלכם כדי להתחיל
              </p>
              <Button
                onClick={handleNewProfile}
                className="mt-4 bg-[#0A5C99] text-white border-[#0A5C99]"
                data-testid="button-new-profile-empty"
              >
                <Plus className="h-4 w-4 ml-1" />
                צור תיבה
              </Button>
            </Card>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {profiles.map(profile => {
              const Icon = iconMap[profile.icon] || Briefcase;
              const filledCount = (Object.keys(profile.fields) as (keyof ContextFields)[])
                .filter(k => profile.fields[k].trim().length > 0).length;
              return (
                <Card
                  key={profile.id}
                  className="p-4 cursor-pointer hover-elevate"
                  onClick={() => handleUseProfile(profile.id)}
                  data-testid={`card-profile-${profile.id}`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-md bg-[#0A5C99]/10 dark:bg-[#0A5C99]/20 flex items-center justify-center shrink-0">
                      <Icon className="h-5 w-5 text-[#0A5C99] dark:text-blue-400" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-foreground truncate" data-testid={`text-profile-name-${profile.id}`}>
                        {profile.name}
                      </h3>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {filledCount}/10 שדות מלאים
                      </p>
                      {profile.fields.targetPerson && (
                        <p className="text-xs text-muted-foreground mt-1 truncate">
                          {profile.fields.targetPerson}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={(e) => { e.stopPropagation(); handleSelectProfile(profile); }}
                        title="ערוך תיבה"
                        data-testid={`button-edit-profile-${profile.id}`}
                      >
                        <PenLine className="h-4 w-4 text-muted-foreground" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={(e) => { e.stopPropagation(); handleDelete(profile.id); }}
                        title="מחק תיבה"
                        data-testid={`button-delete-profile-${profile.id}`}
                      >
                        <Trash2 className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    </div>
                  </div>
                  <div className="mt-3 pt-2 border-t">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-[#0A5C99] dark:text-blue-400">
                      <Rocket className="h-3.5 w-3.5" />
                      לחצו להשתמש בתיבה זו
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      ) : (
        <div>
          <div className="flex items-center justify-between mb-6 gap-2 flex-wrap">
            <Button
              variant="outline"
              onClick={handleBack}
              data-testid="button-back-to-list"
            >
              <ArrowRight className="h-4 w-4 ml-1" />
              חזרה לרשימה
            </Button>
            <Button
              onClick={handleSave}
              className="bg-[#0A5C99] text-white border-[#0A5C99]"
              data-testid="button-save-profile"
            >
              <Save className="h-4 w-4 ml-1" />
              {isNew ? "צור תיבה" : "שמור שינויים"}
            </Button>
          </div>

          <Card className="p-6 mb-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="relative">
                <button
                  onClick={() => setShowIconPicker(!showIconPicker)}
                  className="w-12 h-12 rounded-md bg-[#0A5C99]/10 dark:bg-[#0A5C99]/20 flex items-center justify-center hover-elevate"
                  data-testid="button-pick-icon"
                >
                  {(() => {
                    const Icon = iconMap[editingIcon] || Briefcase;
                    return <Icon className="h-6 w-6 text-[#0A5C99] dark:text-blue-400" />;
                  })()}
                </button>
                {showIconPicker && (
                  <div className="absolute top-14 right-0 z-50 bg-background border rounded-md shadow-lg p-3 grid grid-cols-4 gap-2 w-48">
                    {PROFILE_ICONS.map(iconName => {
                      const Icon = iconMap[iconName] || Briefcase;
                      return (
                        <button
                          key={iconName}
                          onClick={() => { setEditingIcon(iconName); setShowIconPicker(false); setHasChanges(true); }}
                          className={`p-2 rounded-md ${editingIcon === iconName ? "bg-[#0A5C99]/20 border border-[#0A5C99]" : "hover-elevate"}`}
                          data-testid={`button-icon-${iconName}`}
                        >
                          <Icon className="h-5 w-5 text-[#0A5C99] dark:text-blue-400 mx-auto" />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
              <input
                type="text"
                value={editingName}
                onChange={(e) => { setEditingName(e.target.value); setHasChanges(true); }}
                placeholder='שם התיבה (לדוגמה: "לקוח א", "פרויקט X")'
                className="flex-1 text-lg font-semibold bg-transparent border-b-2 border-[#0A5C99]/30 focus:border-[#0A5C99] outline-none py-1 px-2 text-foreground"
                data-testid="input-profile-name"
              />
            </div>
          </Card>

          <div className="space-y-4">
            {(Object.keys(FIELD_LABELS) as (keyof ContextFields)[]).map((fieldKey, idx) => (
              <Card key={fieldKey} className="p-4">
                <label className="flex items-center gap-2 text-sm font-semibold text-foreground mb-2">
                  <span className="w-5 h-5 rounded-full bg-[#0A5C99] text-white flex items-center justify-center text-[10px] font-bold shrink-0">
                    {idx + 1}
                  </span>
                  {FIELD_LABELS[fieldKey]}
                </label>
                <Textarea
                  value={editingFields[fieldKey]}
                  onChange={(e) => handleFieldChange(fieldKey, e.target.value)}
                  placeholder={FIELD_PLACEHOLDERS[fieldKey]}
                  className="resize-none text-sm min-h-[60px]"
                  rows={2}
                  data-testid={`input-field-${fieldKey}`}
                />
              </Card>
            ))}
          </div>

          <div className="flex justify-center mt-6">
            <Button
              onClick={handleSave}
              className="bg-[#0A5C99] text-white border-[#0A5C99] px-8"
              data-testid="button-save-profile-bottom"
            >
              <Save className="h-4 w-4 ml-1" />
              {isNew ? "צור תיבה" : "שמור שינויים"}
            </Button>
          </div>
        </div>
      )}
    </main>
  );
}
