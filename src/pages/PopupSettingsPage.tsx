import React, { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import Swal from "sweetalert2";
import {
  Popup,
  PopupType,
  PopupForCreateDto,
  PopupForUpdateDto,
  PopupTargetEntity,
} from "@/types/popup";
import {
  fetchActivePopup,
  activatePopup,
  updatePopup,
  deactivatePopup,
  uploadPopupImage,
} from "@/services/popup-service";
import {
  fetchPopupTargetEntities,
  getPopupTypeLabel,
} from "@/services/popup-target-service";
import { MessageSquareMore, Edit, Trash2, Plus, Upload } from "lucide-react";

const PopupSettingsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === "ar";
  const [popup, setPopup] = useState<Popup | null>(null);
  const [loading, setLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [updateDialogOpen, setUpdateDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  
  // Target entities state
  const [targetEntities, setTargetEntities] = useState<PopupTargetEntity[]>([]);
  const [loadingTargets, setLoadingTargets] = useState(false);

  // Form states
  const [title, setTitle] = useState("");
  const [type, setType] = useState<PopupType>(PopupType.Items);
  const [targetId, setTargetId] = useState<number | undefined>(undefined);
  const [image, setImage] = useState<File | null>(null);

  const storeId = "1"; // You might want to get this from context or props

  // Load target entities based on type
  const loadTargetEntities = useCallback(async (popupType: PopupType) => {
    setLoadingTargets(true);
    try {
      const entities = await fetchPopupTargetEntities(storeId, popupType);
      setTargetEntities(entities);
    } catch (error) {
      console.error("Error loading target entities:", error);
      setTargetEntities([]);
    } finally {
      setLoadingTargets(false);
    }
  }, [storeId]);

  const loadPopup = async () => {
    setLoading(true);
    try {
      const activePopup = await fetchActivePopup(storeId);
      setPopup(activePopup);
    } catch (error) {
      console.error("Error loading popup:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPopup();
  }, []);

  // Load target entities when type changes
  useEffect(() => {
    if (type) {
      loadTargetEntities(type);
    }
  }, [type, loadTargetEntities]);

  // Load target entities when opening update dialog with existing popup
  useEffect(() => {
    if (updateDialogOpen && popup && popup.type) {
      loadTargetEntities(popup.type);
    }
  }, [updateDialogOpen, popup, loadTargetEntities]);

  const handleCreatePopup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error(t("titleRequired"));
      return;
    }

    setSubmitting(true);
    try {
      const dto: PopupForCreateDto = {
        title,
        type,
        targetId,
      };

      const newPopup = await activatePopup(storeId, dto);

      // If image is selected, upload it separately
      if (image) {
        setUploadingImage(true);
        try {
          await uploadPopupImage(storeId, image, newPopup.id);
        } catch (imageError) {
          console.error("Error uploading image:", imageError);
          toast.error(t("failedToUploadImage"));
        } finally {
          setUploadingImage(false);
        }
      }

      // Close dialog and reset form first
      setCreateDialogOpen(false);
      resetForm();
      
      // Then fetch the latest popup data
      await loadPopup();
    } catch (error) {
      console.error("Error creating popup:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdatePopup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error(t("titleRequired"));
      return;
    }

    setSubmitting(true);
    try {
      const dto: PopupForUpdateDto = {
        title,
        type,
        targetId,
      };

      const updatedPopup = await updatePopup(storeId, dto);
      setPopup(updatedPopup);
      setUpdateDialogOpen(false);
      resetForm();
      
      // Show success alert
      Swal.fire({
        title: t("success"),
        text: t("popupUpdatedSuccessfully"),
        icon: "success",
        confirmButtonColor: "#10b981",
      });
      
      // Fetch the latest popup data
      await loadPopup();
    } catch (error) {
      console.error("Error updating popup:", error);
      Swal.fire({
        title: t("error"),
        text: t("failedToUpdatePopup"),
        icon: "error",
        confirmButtonColor: "#ef4444",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivatePopup = async () => {
    if (!popup) return;

    const result = await Swal.fire({
      title: t("confirmDeactivatePopup"),
      text: t("deactivatePopupWarning"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      confirmButtonText: t("deactivate"),
      cancelButtonText: t("cancel"),
      reverseButtons: isRTL,
    });

    if (result.isConfirmed) {
      try {
        await deactivatePopup(storeId);
        setPopup(null);
        Swal.fire({
          title: t("success"),
          text: t("popupDeactivatedSuccessfully"),
          icon: "success",
          confirmButtonColor: "#10b981",
        });
      } catch (error) {
        console.error("Error deactivating popup:", error);
        Swal.fire({
          title: t("error"),
          text: t("failedToDeactivatePopup"),
          icon: "error",
          confirmButtonColor: "#ef4444",
        });
      }
    }
  };

  const handleImageUpload = async (file: File) => {
    if (!popup) return;

    setUploadingImage(true);
    try {
      await uploadPopupImage(storeId, file, popup.id);
      
      // Fetch the latest popup data after successful upload
      await loadPopup();
      
      // Show success alert
      Swal.fire({
        title: t("success"),
        text: t("imageUploadedSuccessfully"),
        icon: "success",
        confirmButtonColor: "#10b981",
        timer: 3000,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Error uploading image:", error);
      Swal.fire({
        title: t("error"),
        text: t("failedToUploadImage"),
        icon: "error",
        confirmButtonColor: "#ef4444",
      });
    } finally {
      setUploadingImage(false);
    }
  };

  const resetForm = () => {
    setTitle("");
    setType(PopupType.Items);
    setTargetId(undefined);
    setImage(null);
  };

  const openCreateDialog = () => {
    resetForm();
    setCreateDialogOpen(true);
  };

  const openUpdateDialog = () => {
    if (popup) {
      setTitle(popup.title);
      setType(popup.type);
      setTargetId(popup.targetId);
      setImage(null);
      setUpdateDialogOpen(true);
    }
  };

  const getPopupTypeLabel = (type: PopupType) => {
    switch (type) {
      case PopupType.Items:
        return t("items");
      case PopupType.Categories:
        return t("categories");
      case PopupType.Companies:
        return t("companies");
      case PopupType.Offeres:
        return t("offers");
      case PopupType.SpecialOffers:
        return t("specialOffers");
      case PopupType.Spotlights:
        return t("spotlights");
      default:
        return "";
    }
  };

  const getTargetDisplayName = (targetId: number | undefined) => {
    if (!targetId) return "N/A";
    const target = targetEntities.find(entity => entity.id === targetId);
    if (!target) return `ID: ${targetId}`;
    return isRTL ? target.nameAR : target.nameEN;
  };

  // Load target entities when popup is loaded to get current target name
  useEffect(() => {
    if (popup && popup.type && popup.targetId) {
      loadTargetEntities(popup.type);
    }
  }, [popup, loadTargetEntities]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {t("popupSettings")}
          </h1>
          <p className="text-muted-foreground">{t("manageStorePopupAds")}</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquareMore className="h-5 w-5" />
            {t("currentPopup")}
          </CardTitle>
          <CardDescription>
            {popup
              ? t("popupActiveDescription")
              : t("noActivePopupDescription")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {popup ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">
                      {t("title")}
                    </Label>
                    <p className="mt-1 text-lg font-semibold">{popup.title}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">
                      {t("type")}
                    </Label>
                    <p className="mt-1">{getPopupTypeLabel(popup.type)}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">
                      {t("selectTarget")}
                    </Label>
                    <p className="mt-1">{getTargetDisplayName(popup.targetId)}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">
                      {t("status")}
                    </Label>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                      <span className="text-green-600 font-medium">
                        {t("active")}
                      </span>
                    </div>
                  </div>
                </div>
                {popup.imageURL && (
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-600">
                      {t("image")}
                    </Label>
                    <img
                      src={popup.imageURL}
                      alt={popup.title}
                      className="w-full max-w-sm h-auto rounded-lg border"
                    />
                  </div>
                )}
                {!popup.imageURL && (
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-600">
                      {t("uploadImage")}
                    </Label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 hover:border-gray-400 transition-colors">
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            handleImageUpload(file);
                          }
                        }}
                        disabled={uploadingImage}
                        className="w-full cursor-pointer file:cursor-pointer file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-primary file:text-primary-foreground file:hover:bg-primary/90"
                      />
                    </div>
                    {uploadingImage && (
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                        {t("uploadingImage")}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-4 border-t">
                <Button
                  onClick={openUpdateDialog}
                  className="flex items-center gap-2"
                >
                  <Edit className="h-4 w-4" />
                  {t("edit")}
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleDeactivatePopup}
                  className="flex items-center gap-2"
                >
                  <Trash2 className="h-4 w-4" />
                  {t("deactivate")}
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <MessageSquareMore className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {t("noActivePopup")}
              </h3>
              <p className="text-gray-500 mb-6">{t("createPopupToStart")}</p>
              <Button
                onClick={openCreateDialog}
                className="flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                {t("createPopup")}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Popup Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{t("createPopup")}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreatePopup} className="space-y-4">
            <div>
              <Label htmlFor="title">{t("title")}</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t("enterPopupTitle")}
                required
              />
            </div>

            <div>
              <Label htmlFor="type">{t("type")}</Label>
              <Select
                value={type.toString()}
                onValueChange={(value) => {
                  const newType = Number(value) as PopupType;
                  setType(newType);
                  setTargetId(undefined); // Reset target when type changes
                }}
              >
                <SelectTrigger
                  className={isRTL ? "justify-end text-right" : "justify-start"}
                >
                  <SelectValue
                    placeholder={t("selectPopupType")}
                    className={isRTL ? "text-right" : ""}
                  />
                </SelectTrigger>
                <SelectContent
                  className={isRTL ? "text-right" : ""}
                  dir={isRTL ? "rtl" : "ltr"}
                >
                  <SelectItem value={PopupType.Items.toString()}>
                    {t("items")}
                  </SelectItem>
                  <SelectItem value={PopupType.Categories.toString()}>
                    {t("categories")}
                  </SelectItem>
                  <SelectItem value={PopupType.Companies.toString()}>
                    {t("companies")}
                  </SelectItem>
                  <SelectItem value={PopupType.Offeres.toString()}>
                    {t("offers")}
                  </SelectItem>
                  <SelectItem value={PopupType.SpecialOffers.toString()}>
                    {t("specialOffers")}
                  </SelectItem>
                  <SelectItem value={PopupType.Spotlights.toString()}>
                    {t("spotlights")}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="targetId">{t("selectTarget")}</Label>
              <Select
                value={targetId?.toString() || ""}
                onValueChange={(value) => setTargetId(value ? Number(value) : undefined)}
                disabled={loadingTargets}
              >
                <SelectTrigger
                  className={isRTL ? "justify-end text-right" : "justify-start"}
                >
                  <SelectValue
                    placeholder={
                      loadingTargets 
                        ? t("loadingTargets") 
                        : t("selectTargetPlaceholder")
                    }
                    className={isRTL ? "text-right" : ""}
                  />
                </SelectTrigger>
                <SelectContent
                  className={isRTL ? "text-right" : ""}
                  dir={isRTL ? "rtl" : "ltr"}
                >
                  {loadingTargets ? (
                    <SelectItem value="loading" disabled>
                      {t("loadingTargets")}
                    </SelectItem>
                  ) : targetEntities.length === 0 ? (
                    <SelectItem value="no-targets" disabled>
                      {t("noTargetsAvailable")}
                    </SelectItem>
                  ) : (
                    targetEntities.map((entity) => (
                      <SelectItem key={entity.id} value={entity.id.toString()}>
                        {isRTL ? entity.nameAR : entity.nameEN}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateDialogOpen(false)}
              >
                {t("cancel")}
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? t("creating") : t("create")}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Update Popup Dialog */}
      <Dialog open={updateDialogOpen} onOpenChange={setUpdateDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{t("updatePopup")}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdatePopup} className="space-y-4">
            <div>
              <Label htmlFor="update-title">{t("title")}</Label>
              <Input
                id="update-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t("enterPopupTitle")}
                required
              />
            </div>

            <div>
              <Label htmlFor="update-type">{t("type")}</Label>
              <Select
                value={type.toString()}
                onValueChange={(value) => {
                  const newType = Number(value) as PopupType;
                  setType(newType);
                  setTargetId(undefined); // Reset target when type changes
                }}
              >
                 <SelectTrigger
                  className={isRTL ? "justify-end text-right" : "justify-start"}
                >
                  <SelectValue
                    placeholder={t("selectPopupType")}
                    className={isRTL ? "text-right" : ""}
                  />
                </SelectTrigger>
                <SelectContent
                  className={isRTL ? "text-right" : ""}
                  dir={isRTL ? "rtl" : "ltr"}
                >
                  <SelectItem value={PopupType.Items.toString()}>
                    {t("items")}
                  </SelectItem>
                  <SelectItem value={PopupType.Categories.toString()}>
                    {t("categories")}
                  </SelectItem>
                  <SelectItem value={PopupType.Companies.toString()}>
                    {t("companies")}
                  </SelectItem>
                  <SelectItem value={PopupType.Offeres.toString()}>
                    {t("offers")}
                  </SelectItem>
                  <SelectItem value={PopupType.SpecialOffers.toString()}>
                    {t("specialOffers")}
                  </SelectItem>
                  <SelectItem value={PopupType.Spotlights.toString()}>
                    {t("spotlights")}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="update-targetId">{t("selectTarget")}</Label>
              <Select
                value={targetId?.toString() || ""}
                onValueChange={(value) => setTargetId(value ? Number(value) : undefined)}
                disabled={loadingTargets}
              >
                <SelectTrigger
                  className={isRTL ? "justify-end text-right" : "justify-start"}
                >
                  <SelectValue
                    placeholder={
                      loadingTargets 
                        ? t("loadingTargets") 
                        : t("selectTargetPlaceholder")
                    }
                    className={isRTL ? "text-right" : ""}
                  />
                </SelectTrigger>
                <SelectContent
                  className={isRTL ? "text-right" : ""}
                  dir={isRTL ? "rtl" : "ltr"}
                >
                  {loadingTargets ? (
                    <SelectItem value="loading-update" disabled>
                      {t("loadingTargets")}
                    </SelectItem>
                  ) : targetEntities.length === 0 ? (
                    <SelectItem value="no-targets-update" disabled>
                      {t("noTargetsAvailable")}
                    </SelectItem>
                  ) : (
                    targetEntities.map((entity) => (
                      <SelectItem key={entity.id} value={entity.id.toString()}>
                        {isRTL ? entity.nameAR : entity.nameEN}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="text-sm text-gray-500">
              {t("noteImageUpdateNotAvailable")}
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setUpdateDialogOpen(false)}
              >
                {t("cancel")}
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? t("updating") : t("update")}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PopupSettingsPage;
