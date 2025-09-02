import React, { useState, useEffect, useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { CalendarIcon, Upload, X, Timer, Search } from "lucide-react";
import { format } from "date-fns";
import {
  SpecialItem,
  SpecialItemForCreateUpdateDto,
} from "@/types/special-item";
import { FullProduct } from "@/types/product";
import { getAllItems, fetchProducts } from "@/services/product-service";
import {
  createSpecialItem,
  updateSpecialItem,
  uploadSpecialItemImage,
} from "@/services/special-item-service";
import Swal from "sweetalert2";

interface SpecialItemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item?: SpecialItem | null;
  onSuccess: () => void;
  storeId: string;
}

const SpecialItemDialog: React.FC<SpecialItemDialogProps> = ({
  open,
  onOpenChange,
  item,
  onSuccess,
  storeId,
}) => {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === "ar";
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [items, setItems] = useState<FullProduct[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [filteredItems, setFilteredItems] = useState<FullProduct[]>([]);
  const debounceRef = useRef<NodeJS.Timeout>();
  const [formData, setFormData] = useState<SpecialItemForCreateUpdateDto>({
    itemId: 0,
    titleEN: "",
    titleAR: "",
    descriptionEN: "",
    descriptionAR: "",
    originalPrice: 0,
    discountedPrice: 0,
    startDate: "",
    endDate: "",
    isPromoted: false,
    isUsingBigUnit: false,
    priority: 1,
  });

  // Load items function
  const loadItems = useCallback(
    async (searchQuery?: string) => {
      setLoadingItems(true);
      try {
        let itemsToSet: FullProduct[] = [];
        
        if (searchQuery && searchQuery.trim()) {
          // Use fetchProducts for search
          const result = await fetchProducts({
            searchTerm: searchQuery,
            page: 1,
            pageSize: 1000,
          });
          itemsToSet = result.data || [];
        } else {
          // Use getAllItems for initial load
          itemsToSet = await getAllItems(storeId);
        }

        // If we're editing an item, ensure the current item is included in the list
        if (item && item.item) {
          const currentItemExists = itemsToSet.some(product => product.id === item.item.id);
          if (!currentItemExists) {
            // Create a minimal FullProduct object from the current item data for display purposes
            const currentItemAsProduct = {
              id: item.item.id,
              nameEN: item.item.nameEN || "",
              nameAR: item.item.nameAR || "",
              descriptionEN: item.item.descriptionEN || null,
              descriptionAR: item.item.descriptionAR || null,
              itemImageForSmallUnitUrl: item.item.itemImageForSmallUnitUrl || null,
              itemImageForBigUnitUrl: item.item.itemImageForBigUnitUrl || null,
              itemAmount: item.item.itemAmount || 0,
              bigUnit: null,
              bigUnitPrice: item.item.bigUnitPrice || null,
              bigUnitSpecialPrice: item.item.bigUnitSpecialPrice || null,
              smallUnit: null,
              smallUnitPrice: item.item.smallUnitPrice || 0,
              smallUnitSpecialPrice: item.item.smallUnitSpecialPrice || null,
              taxPrcent: item.item.taxPrcent || 0,
              vatPrcent: item.item.vatPrcent || 0,
              per: null,
              calories: item.item.calories || 0,
              protein: item.item.protein || 0,
              fat: item.item.fat || 0,
              carbohydrates: item.item.carbohydrates || 0,
              expiration: item.item.expiration || 0,
              expirationType: item.item.expirationType || "Day",
              isSoldByWeight: item.item.isSoldByWeight || false,
              isSellByCustomValue: false,
              customValue: 0,
              maximumAmountForUser: null,
              category: null,
              subCategory: null,
              company: null,
              tags: [],
              tagIds: [],
              notices: [],
              noticeIds: [],
              flavours: [],
              flavourIds: [],
              itemImageForBigUnit: item.item.itemImageForBigUnit || null,
              itemImageForBigUnitFileLength: null,
              itemImageForSmallUnit: item.item.itemImageForSmallUnit || null,
              itemImageForSmallUnitFileLength: null,
            } as FullProduct;
            // Add the current item to the beginning of the list
            itemsToSet = [currentItemAsProduct, ...itemsToSet];
          }
        }

        setItems(itemsToSet);
        setFilteredItems(itemsToSet);
      } catch (error) {
        console.error("Error loading items:", error);
        setItems([]);
        setFilteredItems([]);
      } finally {
        setLoadingItems(false);
      }
    },
    [storeId, item]
  );

  // Debounced search function
  const handleSearch = useCallback(
    (term: string) => {
      setSearchTerm(term);

      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }

      if (!term.trim()) {
        // If search is cleared, reload all items immediately
        setIsSearching(false);
        loadItems();
        return;
      }

      setIsSearching(true);
      debounceRef.current = setTimeout(() => {
        loadItems(term);
        setIsSearching(false);
      }, 500);
    },
    [loadItems]
  );

  // Load items when dialog opens
  useEffect(() => {
    if (open) {
      // Always load items when dialog opens, reset search
      setSearchTerm("");
      setIsSearching(false);
      loadItems();
    }
  }, [open, loadItems]);

  // Debug effect to log selection state
  useEffect(() => {
    if (open && item && formData.itemId > 0 && filteredItems.length > 0) {
      const selectedItem = filteredItems.find(product => product.id === formData.itemId);
      console.log('Selection Debug:', {
        itemId: formData.itemId,
        selectedItem: selectedItem,
        filteredItemsCount: filteredItems.length,
        firstFewItems: filteredItems.slice(0, 3).map(p => ({ id: p.id, nameEN: p.nameEN, nameAR: p.nameAR }))
      });
    }
  }, [open, item, formData.itemId, filteredItems]);

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  // Calculate discount percentage when prices change
  const calculateDiscountPercentage = (
    original: number,
    discounted: number
  ) => {
    if (original <= 0) return 0;
    return Math.round(((original - discounted) / original) * 100);
  };

  // Reset form when dialog opens/closes or item changes
  useEffect(() => {
    if (open) {
      if (item) {
        setFormData({
          itemId: item.item.id,
          titleEN: item.titleEN || "",
          titleAR: item.titleAR || "",
          descriptionEN: item.descriptionEN || "",
          descriptionAR: item.descriptionAR || "",
          originalPrice: item.originalPrice,
          discountedPrice: item.discountedPrice,
          startDate: item.startDate,
          endDate: item.endDate,
          isPromoted: item.isPromoted,
          isUsingBigUnit: item.isUsingBigUnit || false,
          priority: item.priority,
        });
        setStartDate(new Date(item.startDate));
        setEndDate(new Date(item.endDate));
      } else {
        setFormData({
          itemId: 0,
          titleEN: "",
          titleAR: "",
          descriptionEN: "",
          descriptionAR: "",
          originalPrice: 0,
          discountedPrice: 0,
          startDate: "",
          endDate: "",
          isPromoted: false,
          isUsingBigUnit: false,
          priority: 1,
        });
        setStartDate(undefined);
        setEndDate(undefined);
        setSearchTerm("");
        // Don't set filteredItems here as it will be set by loadItems
      }
    }
  }, [open, item]);

  // Update discount percentage when prices change
  const [discountPercentage, setDiscountPercentage] = useState(0);

  useEffect(() => {
    const percentage = calculateDiscountPercentage(
      formData.originalPrice,
      formData.discountedPrice
    );
    setDiscountPercentage(percentage);
  }, [formData.originalPrice, formData.discountedPrice]);

  // Update date strings when Date objects change
  useEffect(() => {
    if (startDate) {
      setFormData((prev) => ({
        ...prev,
        startDate: startDate.toISOString(),
      }));
    }
  }, [startDate]);

  useEffect(() => {
    if (endDate) {
      setFormData((prev) => ({
        ...prev,
        endDate: endDate.toISOString(),
      }));
    }
  }, [endDate]);

  const handleInputChange = (
    field: keyof SpecialItemForCreateUpdateDto,
    value: any
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const imageUrl = await uploadSpecialItemImage(storeId, file);
      // Note: imageUrl is no longer part of the DTO, handle separately if needed

      Swal.fire({
        title: t("success"),
        text: t("specialItemImageUploadedSuccessfully"),
        icon: "success",
        confirmButtonColor: "#10b981",
        timer: 2000,
      });
    } catch (error) {
      console.error("Error uploading image:", error);
      Swal.fire({
        title: t("error"),
        text: t("failedToUploadSpecialItemImage"),
        icon: "error",
        confirmButtonColor: "#ef4444",
      });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (item) {
        // Include the id in the DTO for update requests
        const updateDto = { ...formData, id: item.id };
        await updateSpecialItem(storeId, item.id, updateDto);
        Swal.fire({
          title: t("success"),
          text: t("specialItemUpdatedSuccessfully"),
          icon: "success",
          confirmButtonColor: "#10b981",
        });
      } else {
        await createSpecialItem(storeId, formData);
        Swal.fire({
          title: t("success"),
          text: t("specialItemCreatedSuccessfully"),
          icon: "success",
          confirmButtonColor: "#10b981",
        });
      }
      onSuccess();
      onOpenChange(false);
    } catch (error) {
      console.error("Error saving special item:", error);
      Swal.fire({
        title: t("error"),
        text: item
          ? t("failedToUpdateSpecialItem")
          : t("failedToCreateSpecialItem"),
        icon: "error",
        confirmButtonColor: "#ef4444",
      });
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = () => {
    return (
      formData.itemId > 0 &&
      formData.originalPrice > 0 &&
      formData.discountedPrice > 0 &&
      formData.discountedPrice < formData.originalPrice &&
      startDate &&
      endDate &&
      startDate < endDate
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Timer className="h-5 w-5" />
            {item ? t("editSpecialItem") : t("createSpecialItem")}
          </DialogTitle>
          <DialogDescription>
            {t("specialItemDialogDescription")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Item Selection with Search */}
          <div className="space-y-4">
            <Label htmlFor="itemSearch">{t("selectItem")} *</Label>

            {/* Search Input */}
            <div className="relative">
              <Search className={`absolute top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 ${isRTL ? 'right-3' : 'left-3'}`} />
              <Input
                id="itemSearch"
                type="text"
                placeholder={t("searchProducts")}
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className={isRTL ? 'pr-10 pl-10 text-right' : 'pl-10 pr-10'}
                dir={isRTL ? "rtl" : "ltr"}
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => handleSearch("")}
                  className={`absolute top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 ${isRTL ? 'left-3' : 'right-3'}`}
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {isSearching && (
              <div className="text-sm text-blue-600">{t("searching")}...</div>
            )}

            {/* Product Selection Dropdown */}
            <Select
              value={formData.itemId > 0 ? formData.itemId.toString() : ""}
              onValueChange={(value) =>
                handleInputChange("itemId", parseInt(value))
              }
              disabled={loadingItems || isSearching}
            >
              <SelectTrigger className={isRTL ? "text-right" : ""}>
                <SelectValue
                  placeholder={
                    loadingItems
                      ? t("loadingItems")
                      : isSearching
                      ? t("searching") + "..."
                      : t("selectItem")
                  }
                  className={isRTL ? "text-right" : ""}
                />  
              </SelectTrigger>
              <SelectContent
                className={isRTL ? "text-right" : ""}
                dir={isRTL ? "rtl" : "ltr"}
              >
                {loadingItems || isSearching ? (
                  <SelectItem value="loading" disabled>
                    {loadingItems ? t("loadingItems") : t("searching")}...
                  </SelectItem>
                ) : filteredItems.length === 0 ? (
                  <SelectItem value="empty" disabled>
                    {searchTerm ? t("noItemsFound") : t("noItemsAvailable")}
                  </SelectItem>
                ) : (
                  filteredItems.map((product) => (
                    <SelectItem key={product.id} value={product.id.toString()}>
                      <div
                        className={`flex items-center ${
                          isRTL ? "space-x-reverse space-x-2" : "space-x-2"
                        }`}
                      >
                        <span>{isRTL ? product.nameAR : product.nameEN}</span>
                      </div>
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>
          {/* Title Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="titleEN">{t("specialItemTitleEN")}</Label>
              <Input
                id="titleEN"
                value={formData.titleEN}
                onChange={(e) => handleInputChange("titleEN", e.target.value)}
                placeholder={t("enterSpecialItemTitleEN")}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="titleAR">{t("specialItemTitleAR")}</Label>
              <Input
                id="titleAR"
                value={formData.titleAR}
                onChange={(e) => handleInputChange("titleAR", e.target.value)}
                placeholder={t("enterSpecialItemTitleAR")}
                dir="rtl"
              />
            </div>
          </div>
          {/* Description Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="descriptionEN">
                {t("specialItemDescriptionEN")}
              </Label>
              <Textarea
                id="descriptionEN"
                value={formData.descriptionEN}
                onChange={(e) =>
                  handleInputChange("descriptionEN", e.target.value)
                }
                placeholder={t("enterSpecialItemDescriptionEN")}
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="descriptionAR">
                {t("specialItemDescriptionAR")}
              </Label>
              <Textarea
                id="descriptionAR"
                value={formData.descriptionAR}
                onChange={(e) =>
                  handleInputChange("descriptionAR", e.target.value)
                }
                placeholder={t("enterSpecialItemDescriptionAR")}
                rows={3}
                dir="rtl"
              />
            </div>
          </div>

          {/* Pricing Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="originalPrice">{t("originalPrice")} *</Label>
              <Input
                id="originalPrice"
                type="number"
                step="0.01"
                min="0"
                value={formData.originalPrice}
                onChange={(e) =>
                  handleInputChange(
                    "originalPrice",
                    parseFloat(e.target.value) || 0
                  )
                }
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="discountedPrice">{t("discountedPrice")} *</Label>
              <Input
                id="discountedPrice"
                type="number"
                step="0.01"
                min="0"
                value={formData.discountedPrice}
                onChange={(e) =>
                  handleInputChange(
                    "discountedPrice",
                    parseFloat(e.target.value) || 0
                  )
                }
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <Label>{t("discountPercentage")}</Label>
              <div className="flex items-center h-10 px-3 border rounded-md bg-gray-50">
                <Badge variant="secondary" className="w-full justify-center">
                  {discountPercentage}% {t("discountOff")}
                </Badge>
              </div>
            </div>
          </div>

          {/* Date Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{t("startDate")} *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !startDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {startDate ? format(startDate, "PPP") : t("selectDate")}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={startDate}
                    onSelect={setStartDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label>{t("endDate")} *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !endDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {endDate ? format(endDate, "PPP") : t("selectDate")}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={endDate}
                    onSelect={setEndDate}
                    initialFocus
                    disabled={(date) => (startDate ? date <= startDate : false)}
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Settings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Switch
                  id="isPromoted"
                  checked={formData.isPromoted}
                  onCheckedChange={(checked) =>
                    handleInputChange("isPromoted", checked)
                  }
                />
                <Label htmlFor="isPromoted">{t("promoteItem")}</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="isUsingBigUnit"
                  checked={formData.isUsingBigUnit || false}
                  onCheckedChange={(checked) =>
                    handleInputChange("isUsingBigUnit", checked)
                  }
                />
                <Label htmlFor="isUsingBigUnit">{t("useForBigUnit")}</Label>
              </div>
            </div>
            <div className="space-y-2">
              <Label>{t("specialItemPriority")}</Label>
              <Input
                id="priority"
                type="number"
                min="1"
                max="100"
                value={formData.priority}
                onChange={(e) =>
                  handleInputChange("priority", parseInt(e.target.value) || 1)
                }
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              {t("cancelSpecialItem")}
            </Button>
            <Button type="submit" disabled={loading || !isFormValid()}>
              {loading
                ? t("specialItemSaving")
                : item
                ? t("updateSpecialItem")
                : t("createSpecialItem")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default SpecialItemDialog;
