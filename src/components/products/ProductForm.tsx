"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createProductSchema, type CreateProductFormData } from "@/lib/product-schema";
import { readNumberInput } from "@/lib/utils";
import type { CreateProductPayload, UpdateProductPayload } from "@/services/api/product";
import {
  useCreateProduct,
  useGetMyProduct,
  useUpdateProduct,
} from "@/services/queries/productQueries";
import { useGetCategories } from "@/services/queries/categoryQueries";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Loader2, Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { Loading } from "../theme/Loading";
import ImageUpload from "./ImageUpload";
import ProductPreview from "./ProductPreview";

interface ProductFormProps {
  productId?: string;
  mode?: "create" | "edit";
}

const FormSection = ({
  title,
  delay,
  action,
  children,
}: {
  title: string;
  delay: number;
  action?: ReactNode;
  children: ReactNode;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="page-card p-6 md:p-7"
  >
    <div className="mb-6 flex items-center justify-between gap-4">
      <h2 className="text-xl font-black tracking-tight text-ink">{title}</h2>
      {action}
    </div>
    {children}
  </motion.div>
);

// Radix Select reports "" when form.reset gives it a value its options don't
// list yet, which cleared the loaded category in edit mode. Neither select
// offers an empty choice, so "" is never the seller's.
const keepChoice = (onChange: (value: string) => void) => (value: string) => {
  if (value) onChange(value);
};

export default function ProductForm({ productId, mode = "create" }: ProductFormProps) {
  const router = useRouter();
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const { data: categories, isLoading: categoriesLoading } = useGetCategories();
  const { mutateAsync: createProduct, isPending } = useCreateProduct();

  // The owner route, not the public one: it loads hidden listings and
  // refreshes an expired session instead of answering 404
  const { data: productData, isLoading: productLoading } = useGetMyProduct(productId, {
    enabled: mode === "edit" && !!productId,
  });

  const { mutateAsync: updateProduct, isPending: isUpdating } = useUpdateProduct();

  // Photos the seller removed during this edit. Tied to the loaded product:
  // when a refetch brings new data and resets the form, they reset with it.
  const [removal, setRemoval] = useState<{ product?: typeof productData; ids: string[] }>({
    ids: [],
  });
  const removedImageIds = removal.product === productData ? removal.ids : [];
  const existingImages =
    mode === "edit"
      ? (productData?.images ?? []).filter((image) => !removedImageIds.includes(image.id))
      : [];

  const form = useForm<CreateProductFormData>({
    resolver: zodResolver(createProductSchema),
    mode: "onChange",
    defaultValues: {
      title: "",
      description: "",
      price: 0,
      condition: "good",
      categoryId: "",
      location: "",
      brand: "",
      attributes: [],
      hasMoreThanOne: false,
      quantity: 1,
      images: [],
    },
  });

  const {
    fields: attributeFields,
    append: appendAttribute,
    remove: removeAttribute,
  } = useFieldArray({
    control: form.control,
    name: "attributes",
  });

  const watchedValues = form.watch();

  useEffect(() => {
    if (mode !== "edit" || !productData) return;
    form.reset({
      title: productData.title,
      description: productData.description,
      price: productData.price,
      originalPrice: productData.originalPrice || undefined,
      condition: productData.condition,
      categoryId: productData.categoryId,
      location: productData.location ?? "",
      brand: productData.brand ?? "",
      attributes: Object.entries(productData.attributes ?? {}).map(([key, value]) => ({
        key,
        value: String(value),
      })),
      hasMoreThanOne: productData.quantity > 1,
      quantity: productData.quantity || 1,
      images: [], // New images to upload
      // The current photos count toward the one-photo minimum, so a price
      // change doesn't force a re-upload
      existingImageCount: productData.images?.length ?? 0,
    });
  }, [mode, productData, form]);

  const removeExistingImage = (imageId: string) => {
    setRemoval({ product: productData, ids: [...removedImageIds, imageId] });
    form.setValue("existingImageCount", existingImages.length - 1, { shouldValidate: true });
  };

  // Off sells exactly one; switching it on starts the count at two
  const syncQuantity = (hasMoreThanOne: boolean) =>
    form.setValue("quantity", hasMoreThanOne ? Math.max(form.getValues("quantity"), 2) : 1, {
      shouldValidate: true,
    });

  const handleSubmit = async (data: CreateProductFormData) => {
    const payload: CreateProductPayload = {
      title: data.title,
      description: data.description,
      price: data.price,
      originalPrice: data.originalPrice || undefined,
      condition: data.condition,
      categoryId: data.categoryId,
      location: data.location?.trim() || undefined,
      brand: data.brand?.trim() || undefined,
      quantity: data.hasMoreThanOne ? data.quantity : 1,
      attributes: Object.fromEntries((data.attributes ?? []).map(({ key, value }) => [key, value])),
    };

    try {
      if (mode === "edit" && productId) {
        // Text the seller cleared goes as "" so the server clears it too; left
        // out, the old value would stay
        const cleared = (previous: string | null | undefined) => (previous ? "" : undefined);
        const update: UpdateProductPayload = {
          ...payload,
          location: payload.location ?? cleared(productData?.location),
          brand: payload.brand ?? cleared(productData?.brand),
        };
        // Send quantity only when the seller changed it. The form counts at
        // least 1, so an untouched save used to put a sold-out listing back on
        // sale — and could overwrite stock a checkout had reserved meanwhile.
        if (update.quantity === (productData?.quantity || 1)) delete update.quantity;
        await updateProduct({
          id: productId,
          data: update,
          imageFiles,
          removeImageIds: removedImageIds,
        });
      } else {
        await createProduct({ data: payload, imageFiles });
      }
      router.push(`/dashboard/listings`);
    } catch (error) {
      console.error(`Failed to ${mode} product:`, error);
    }
  };

  if (mode === "edit" && productLoading) return <Loading />;
  if (mode === "edit" && !productData) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
        <h2 className="mb-4 text-2xl font-bold text-red-700">Product not found</h2>
        <p className="mb-4 text-sm text-red-600 md:text-base">
          The product you&apos;re trying to edit doesn&apos;t exist.
        </p>
        <Button onClick={() => router.push("/dashboard/listings")}>Back to Listings</Button>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Form */}
      <div className="lg:col-span-2">
        <Form {...form}>
          <form className="space-y-8">
            <FormSection title="Photos" delay={0}>
              <FormField
                control={form.control}
                name="images"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <ImageUpload
                        existingImages={existingImages}
                        images={field.value || []}
                        onFilesChange={setImageFiles}
                        onImagesChange={field.onChange}
                        onRemoveExisting={removeExistingImage}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </FormSection>

            <FormSection title="About the item" delay={0.1}>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="md:col-span-2">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Title *</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter product title" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="md:col-span-2">
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description *</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Describe your product in detail..."
                            className="min-h-[120px]"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="condition"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Condition *</FormLabel>
                      <Select onValueChange={keepChoice(field.onChange)} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select condition" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="new">New</SelectItem>
                          <SelectItem value="like_new">Like New</SelectItem>
                          <SelectItem value="good">Good</SelectItem>
                          <SelectItem value="fair">Fair</SelectItem>
                          <SelectItem value="poor">Poor</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="categoryId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category *</FormLabel>
                      <Select
                        onValueChange={keepChoice(field.onChange)}
                        value={field.value}
                        disabled={categoriesLoading}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue
                              placeholder={
                                categoriesLoading ? "Loading categories..." : "Select category"
                              }
                            />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {categories?.map((category) => (
                            <SelectItem key={category.id} value={category.id}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="brand"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Brand</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter brand" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Location</FormLabel>
                      <FormControl>
                        <Input placeholder="City or area" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </FormSection>

            <FormSection title="Price" delay={0.2}>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Price *</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="50"
                          min="0"
                          placeholder="0.00"
                          {...field}
                          value={field.value ?? ""}
                          onChange={(e) => field.onChange(readNumberInput(e.target))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="originalPrice"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Original price</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="50"
                          min="0"
                          placeholder="0.00"
                          {...field}
                          value={field.value ?? ""}
                          onChange={(e) => field.onChange(readNumberInput(e.target))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="md:col-span-2">
                  <FormField
                    control={form.control}
                    name="hasMoreThanOne"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={(checked) => {
                              field.onChange(checked === true);
                              syncQuantity(checked === true);
                            }}
                          />
                        </FormControl>
                        <FormLabel>I have more than one</FormLabel>
                      </FormItem>
                    )}
                  />
                </div>

                {watchedValues.hasMoreThanOne && (
                  <FormField
                    control={form.control}
                    name="quantity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quantity *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="1"
                            placeholder="2"
                            {...field}
                            value={field.value ?? ""}
                            onChange={(e) => field.onChange(readNumberInput(e.target))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </div>
            </FormSection>

            <FormSection
              title="Specs"
              delay={0.3}
              action={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="rounded-lg border-line bg-white text-ink-soft hover:bg-accent"
                  onClick={() => appendAttribute({ key: "", value: "" })}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add spec
                </Button>
              }
            >
              {attributeFields.length === 0 ? (
                <p className="text-sm text-ink-soft">
                  Optional. Add what a buyer would ask about, such as the model, size or the year
                  you bought it.
                </p>
              ) : (
                <div className="space-y-4">
                  {attributeFields.map((attribute, index) => (
                    <div key={attribute.id} className="flex items-center space-x-4">
                      <FormField
                        control={form.control}
                        name={`attributes.${index}.key`}
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormControl>
                              <Input placeholder="e.g. Model" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`attributes.${index}.value`}
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormControl>
                              <Input placeholder="e.g. iPhone 13" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button
                        aria-label="Remove spec"
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeAttribute(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </FormSection>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex flex-col justify-end gap-4 sm:flex-row"
            >
              <Button
                type="button"
                onClick={form.handleSubmit(handleSubmit)}
                disabled={isPending || isUpdating || productLoading || !form.formState.isValid}
                className="h-11 w-full rounded-xl sm:w-auto"
              >
                {isPending || isUpdating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {mode === "edit" ? "Updating..." : "Publishing..."}
                  </>
                ) : mode === "edit" ? (
                  "Update Product"
                ) : (
                  "Publish Product"
                )}
              </Button>
            </motion.div>
          </form>
        </Form>
      </div>

      {/* Preview Panel */}
      <div className="lg:col-span-1">
        <ProductPreview
          data={{
            ...watchedValues,
            images: [...existingImages.map((image) => image.url), ...(watchedValues.images ?? [])],
          }}
        />
      </div>
    </div>
  );
}
