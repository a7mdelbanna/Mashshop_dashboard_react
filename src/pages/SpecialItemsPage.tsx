import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SpecialItem } from "@/types/special-item";
import {
  fetchSpecialItems,
  deleteSpecialItem,
} from "@/services/special-item-service";
import { Plus, Edit, Trash2, Timer, Trophy, Search } from "lucide-react";
import Swal from "sweetalert2";
import SpecialItemDialog from "@/components/special-items/SpecialItemDialog";

const SpecialItemsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === "ar";
  const [specialItems, setSpecialItems] = useState<SpecialItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<SpecialItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SpecialItem | null>(null);

  const storeId = "1"; // You might want to get this from context or props

  const loadSpecialItems = async () => {
    setLoading(true);
    try {
      const items = await fetchSpecialItems(storeId);
      setSpecialItems(items);
      setFilteredItems(items);
    } catch (error) {
      console.error("Error loading special items:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSpecialItems();
  }, []);

  // Filter items based on search term
  useEffect(() => {
    if (!searchTerm) {
      setFilteredItems(specialItems);
    } else {
      const filtered = specialItems.filter(
        (specialItem) =>
          (isRTL ? specialItem.titleAR : specialItem.titleEN)
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          (isRTL ? specialItem.item.nameAR : specialItem.item.nameEN)
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
      );
      setFilteredItems(filtered);
    }
  }, [searchTerm, specialItems, isRTL]);

  const handleCreateNew = () => {
    setEditingItem(null);
    setDialogOpen(true);
  };

  const handleEdit = (item: SpecialItem) => {
    setEditingItem(item);
    setDialogOpen(true);
  };

  const handleDelete = async (item: SpecialItem) => {
    const result = await Swal.fire({
      title: t("confirmDeleteSpecialItem"),
      text: t("deleteSpecialItemWarning"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      confirmButtonText: t("deleteSpecialItem"),
      cancelButtonText: t("cancelSpecialItem"),
      reverseButtons: isRTL,
    });

    if (result.isConfirmed) {
      try {
        await deleteSpecialItem(storeId, item.id);
        await loadSpecialItems();
        Swal.fire({
          title: t("success"),
          text: t("specialItemDeletedSuccessfully"),
          icon: "success",
          confirmButtonColor: "#10b981",
        });
      } catch (error) {
        console.error("Error deleting special item:", error);
        Swal.fire({
          title: t("error"),
          text: t("failedToDeleteSpecialItem"),
          icon: "error",
          confirmButtonColor: "#ef4444",
        });
      }
    }
  };

  const formatCountdown = (countdownTime: any) => {
    if (!countdownTime) return "-";
    const { days, hours, minutes } = countdownTime;
    return `${days}${t("daysShort")} ${hours}${t("hoursShort")} ${minutes}${t(
      "minutesShort"
    )}`;
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price);
  };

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
            {t("specialItems")}
          </h1>
          <p className="text-muted-foreground">{t("manageSpecialItems")}</p>
        </div>
        <Button onClick={handleCreateNew} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          {t("addSpecialItem")}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5" />
            {t("specialItems")}
          </CardTitle>
          <CardDescription>{t("specialItemsDescription")}</CardDescription>
          <div className="flex items-center space-x-2 mt-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t("searchSpecialItems")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">
                    {t("specialItemName")}
                  </TableHead>
                  <TableHead className="text-left">{t("title")}</TableHead>
                  <TableHead className="text-center">
                    {t("specialItemPricing")}
                  </TableHead>
                  <TableHead className="text-center">
                    {t("specialItemStatus")}
                  </TableHead>
                  <TableHead className="text-center">
                    {t("specialItemPriority")}
                  </TableHead>
                  <TableHead className="text-left">
                    {t("specialItemActions")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredItems.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-4">
                      {t("noSpecialItemsFound")}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredItems.map((specialItem) => (
                    <TableRow key={specialItem.id}>
                      <TableCell className="text-left">
                        <div className="flex items-center space-x-3">
                          {(specialItem.item.itemImageForSmallUnitUrl ||
                            specialItem.item.itemImageUrl) && (
                            <img
                              src={
                                specialItem.item.itemImageForSmallUnitUrl ||
                                specialItem.item.itemImageUrl
                              }
                              alt={specialItem.item.nameEN}
                              className="w-10 h-10 rounded object-cover"
                            />
                          )}
                          <div>
                            <div className="font-medium">
                              {isRTL
                                ? specialItem.item.nameAR
                                : specialItem.item.nameEN}
                            </div>
                            <div className="text-sm text-gray-500">
                              {specialItem.item.smallUnit &&
                                (isRTL
                                  ? specialItem.item.smallUnit.nameAR
                                  : specialItem.item.smallUnit.nameEN ||
                                    specialItem.item.smallUnit.nameAR)}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-left">
                        <div>
                          <div className="font-medium">
                            {isRTL ? specialItem.titleAR : specialItem.titleEN}
                          </div>
                          <div className="text-sm text-gray-500 max-w-xs truncate">
                            {isRTL
                              ? specialItem.descriptionAR
                              : specialItem.descriptionEN}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="space-y-1">
                          <div className="flex items-center justify-center space-x-2">
                            <span className="text-green-600 font-semibold">
                              {formatPrice(specialItem.discountedPrice)}
                            </span>
                            <span className="text-sm text-gray-500 line-through">
                              {formatPrice(specialItem.originalPrice)}
                            </span>
                          </div>
                          <div className="flex justify-center">
                            <Badge variant="secondary" className="text-xs">
                              {specialItem.discountPercentage}%{" "}
                              {t("discountOff")}
                            </Badge>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="space-y-1">
                          <div className="flex items-center justify-center space-x-2 flex-wrap">
                            <Badge
                              variant={
                                specialItem.isCurrentlyActive
                                  ? "default"
                                  : "secondary"
                              }
                              className="text-xs"
                            >
                              {specialItem.isCurrentlyActive ? (
                                <>
                                  <Timer className="w-3 h-3 mr-1" />
                                  {t("specialItemActive")}
                                </>
                              ) : (
                                t("specialItemInactive")
                              )}
                            </Badge>
                            {specialItem.isPromoted && (
                              <Badge variant="outline" className="text-xs">
                                <Trophy className="w-3 h-3 mr-1" />
                                {t("specialItemPromoted")}
                              </Badge>
                            )}
                          </div>
                          {specialItem.isCurrentlyActive && (
                            <div className="text-xs text-gray-500 text-center">
                              {formatCountdown(specialItem.countdownTime)}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex justify-center">
                          <Badge variant="outline">
                            {specialItem.priority}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="btn btn-icon btn-sm btn-light-warning"
                            onClick={() => handleEdit(specialItem)}
                          >
                            <i className="ki-duotone ki-pencil fs-2">
                              <span className="path1"></span>
                              <span className="path2"></span>
                              <span className="path3"></span>
                              <span className="path4"></span>
                              <span className="path5"></span>
                            </i>
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handleDelete(specialItem)}
                            className="btn btn-icon btn-sm btn-light-danger"
                          >
                            <i className="ki-duotone ki-trash fs-2">
                              <span className="path1"></span>
                              <span className="path2"></span>
                              <span className="path3"></span>
                              <span className="path4"></span>
                              <span className="path5"></span>
                            </i>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <SpecialItemDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        item={editingItem}
        onSuccess={loadSpecialItems}
        storeId={storeId}
      />
    </div>
  );
};

export default SpecialItemsPage;
