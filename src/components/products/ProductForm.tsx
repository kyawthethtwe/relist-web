"use client";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  createProductSchema,
  type CreateProductFormData,
} from "@/lib/product-schema";
import type { CreateProductPayload } from "@/services/api/product";
import { useCreateProduct, useGetSingleProduct, useUpdateProduct } from "@/services/queries/productQueries";
import { useGetCategories } from "@/services/queries/categoryQueries";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { CalendarIcon, Loader2, Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { Loading } from "../theme/Loading";
import ImageUpload from "./ImageUpload";
// import ModelUpload from "./ModelUpload"
import ProductPreview from "./ProductPreview";

interface ProductFormProps {
  productId?: string;
  mode?: "create" | "edit";
}

export default function ProductForm({ productId, mode = "create" }: ProductFormProps) {
  const router = useRouter();
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const { data: categories, isLoading: categoriesLoading } = useGetCategories();
  const { mutateAsync: createProduct, isPending } = useCreateProduct();

  const { data: productData, isLoading: productLoading } = useGetSingleProduct(productId, { enabled: mode === "edit" && !!productId });
  
  const { mutateAsync: updateProduct, isPending: isUpdating } = useUpdateProduct();

  const form = useForm<CreateProductFormData>({
    resolver: zodResolver(createProductSchema),
    mode: "onChange",
    defaultValues: {
      title: "",
      description: "",
      price: 0,
      quantity: 1,
      condition: "good",
      status: "active",
      attributes: [],
      location: "",
      categoryId: "",
      isNegotiable: false,
      hasWarranty: false,
      isUrgentSale: false,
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
    if (mode === "edit" && productData) {
      const attributesArray = productData.attributes 
      ? Object.entries(productData.attributes).map(([key, value]) => ({ key, value: String(value) }))
      : [];
      form.reset({
      title: productData.title,
      description: productData.description,
      price: productData.price,
      quantity: productData.quantity || 1,
      condition: productData.condition,
      status: productData.status,
      categoryId: productData.categoryId,
      brand: productData.brand || "",
      model: productData.model || "",
      yearOfPurchase: productData.yearOfPurchase || undefined,
      originalPrice: productData.originalPrice || undefined,
      isNegotiable: productData.isNegotiable || false,
      location: productData.location || "",
      latitude: productData.latitude || undefined,
      longitude: productData.longitude || undefined,
      availableUntil: productData.availableUntil ? new Date(productData.availableUntil) : undefined,
      isUrgentSale: productData.isUrgentSale || false,
      hasWarranty: productData.hasWarranty || false,
      warrantyExpiration: productData.warrantyExpiration ? new Date(productData.warrantyExpiration) : undefined,
      reasonForSelling: productData.reasonForSelling || "",
      attributes: attributesArray,
      images: [], // New images to upload
    });
    }
  }, [mode, productData, form]);

  const handleSubmit = async (data: CreateProductFormData) => {
    try {
      // Transform CreateProductFormData to CreateProductPayload
      const payload: CreateProductPayload = {
        title: data.title,
        description: data.description,
        price: data.price,
        quantity: data.quantity,
        condition: data.condition,
        categoryId: data.categoryId,
        brand: data.brand || undefined,
        model: data.model || undefined,
        yearOfPurchase: data.yearOfPurchase || undefined,
        originalPrice: data.originalPrice || undefined,
        isNegotiable: data.isNegotiable,
        location: data.location,
        latitude: data.latitude || undefined,
        longitude: data.longitude || undefined,
        availableUntil: data.availableUntil?.toISOString(),
        isUrgentSale: data.isUrgentSale,
        hasWarranty: data.hasWarranty,
        warrantyExpiration: data.warrantyExpiration?.toISOString(),
        reasonForSelling: data.reasonForSelling || undefined,
        // Convert attributes array to object
        attributes: (data.attributes || []).reduce((acc, attr) => {
          acc[attr.key] = attr.value;
          return acc;
        }, {} as Record<string, string>),
      };

      if (mode === "edit" && productId) {
        await updateProduct({ id: productId, data: payload, imageFiles });
        console.log("Edit mode - productId:", productId, "payload:", payload);
        router.push(`/dashboard/listings`);
      } else {
        // Create mode
        await createProduct({ data: payload, imageFiles });
        router.push(`/dashboard/listings`);
      }
    } catch (error) {
      console.error(`Failed to ${mode} product:`, error);
    }
  };

  const formSections = [
    {
      title: "Basic Information",
      fields: ["title", "description", "price", "condition", "categoryId"],
    },
    {
      title: "Product Details",
      fields: [
        "brand",
        "model",
        "yearOfPurchase",
        "originalPrice",
        "isNegotiable",
      ],
    },
    {
      title: "Location & Availability",
      fields: [
        "location",
        "latitude",
        "longitude",
        "availableUntil",
        "isUrgentSale",
      ],
    },
    {
      title: "Warranty & Selling Info",
      fields: ["hasWarranty", "warrantyExpiration", "reasonForSelling"],
    },
  ];
  if (mode === "edit" && productLoading) return <Loading />;
  if (mode === "edit" && !productData) {
  return (
    <div className="text-center py-12">
      <h2 className="text-2xl font-semibold mb-4 text-red-600">Product Not Found</h2>
      <p className="text-muted-foreground mb-4">The product you&apos;re trying to edit doesn&apos;t exist.</p>
      <Button onClick={() => router.push("/dashboard/listings")}>
        Back to Listings
      </Button>
    </div>
  );
}
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Form */}
      <div className="lg:col-span-2">
        <Form {...form}>
          <form className="space-y-8">
            {/* Images Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-lg p-6 shadow-sm border"
            >
              <h2 className="text-xl font-semibold mb-4">Product Images</h2>
              <FormField
                control={form.control}
                name="images"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <ImageUpload
                        images={field.value || []}
                        onImagesChange={field.onChange}
                        onFilesChange={setImageFiles}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </motion.div>

            {/* 3D Model Section */}
            {/* <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-lg p-6 shadow-sm border"
            >
                <h2 className="text-xl font-semibold mb-4">3D Model (Optional)</h2>
                <FormField
                control={form.control}
                name="modelUrl"
                render={({ field }) => (
                    <FormItem>
                    <FormControl>
                        <ModelUpload modelUrl={field.value} onModelChange={field.onChange} />
                    </FormControl>
                    <FormDescription>Upload a 3D model to enable AR preview for buyers</FormDescription>
                    </FormItem>
                )}
                />
            </motion.div> */}

            {/* Form Sections */}
            {formSections.map((section, sectionIndex) => (
              <motion.div
                key={section.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + sectionIndex * 0.1 }}
                className="bg-white rounded-lg p-6 shadow-sm border"
              >
                <h2 className="text-xl font-semibold mb-6">{section.title}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Basic Information Fields */}
                  {section.title === "Basic Information" && (
                    <>
                      <div className="md:col-span-2">
                        <FormField
                          control={form.control}
                          name="title"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Title *</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="Enter product title"
                                  {...field}
                                />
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
                                onChange={(e) =>
                                  field.onChange(
                                    Number.parseFloat(e.target.value) || 0
                                  )
                                }
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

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
                                placeholder="1"
                                {...field}
                                onChange={(e) =>
                                  field.onChange(
                                    Number.parseInt(e.target.value) || 1
                                  )
                                }
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="condition"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Condition *</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select condition" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="new">New</SelectItem>
                                <SelectItem value="like_new">
                                  Like New
                                </SelectItem>
                                <SelectItem value="good">Good</SelectItem>
                                <SelectItem value="fair">Fair</SelectItem>
                                <SelectItem value="poor">Poor</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="md:col-span-2">
                        <FormField
                          control={form.control}
                          name="categoryId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Category *</FormLabel>
                              <Select
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                                disabled={categoriesLoading}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue
                                      placeholder={
                                        categoriesLoading
                                          ? "Loading categories..."
                                          : "Select category"
                                      }
                                    />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {categories?.map((category) => (
                                    <SelectItem
                                      key={category.id}
                                      value={category.id}
                                    >
                                      {category.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </>
                  )}

                  {/* Product Details Fields */}
                  {section.title === "Product Details" && (
                    <>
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
                        name="model"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Model</FormLabel>
                            <FormControl>
                              <Input placeholder="Enter model" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="yearOfPurchase"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Year of Purchase</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="1900"
                                max={new Date().getFullYear()}
                                placeholder="2023"
                                {...field}
                                onChange={(e) =>
                                  field.onChange(
                                    Number.parseInt(e.target.value) || undefined
                                  )
                                }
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
                            <FormLabel>Original Price</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                step="50"
                                min="0"
                                placeholder="0.00"
                                {...field}
                                onChange={(e) =>
                                  field.onChange(
                                    Number.parseFloat(e.target.value) ||
                                      undefined
                                  )
                                }
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="md:col-span-2">
                        <FormField
                          control={form.control}
                          name="isNegotiable"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                              <FormControl>
                                <Checkbox
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                />
                              </FormControl>
                              <FormLabel>Price is negotiable</FormLabel>
                            </FormItem>
                          )}
                        />
                      </div>
                    </>
                  )}

                  {/* Location & Availability Fields */}
                  {section.title === "Location & Availability" && (
                    <>
                      <div className="md:col-span-2">
                        <FormField
                          control={form.control}
                          name="location"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Location</FormLabel>
                              <FormControl>
                                <Input placeholder="City, State" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="latitude"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Latitude</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                step="any"
                                placeholder="40.7128"
                                {...field}
                                onChange={(e) =>
                                  field.onChange(
                                    Number.parseFloat(e.target.value) ||
                                      undefined
                                  )
                                }
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="longitude"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Longitude</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                step="any"
                                placeholder="-74.0060"
                                {...field}
                                onChange={(e) =>
                                  field.onChange(
                                    Number.parseFloat(e.target.value) ||
                                      undefined
                                  )
                                }
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="availableUntil"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Available Until</FormLabel>
                            <Popover>
                              <PopoverTrigger asChild>
                                <FormControl>
                                  <Button
                                    variant="outline"
                                    className="w-full pl-3 text-left font-normal bg-transparent text-black"
                                  >
                                    {field.value ? (
                                      format(field.value, "PPP")
                                    ) : (
                                      <span>Pick a date</span>
                                    )}
                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                  </Button>
                                </FormControl>
                              </PopoverTrigger>
                              <PopoverContent
                                className="w-fit p-0"
                                align="start"
                              >
                                <Calendar
                                  mode="single"
                                  selected={field.value}
                                  onSelect={field.onChange}
                                  disabled={(date) => date < new Date()}
                                  className="w-full"
                                />
                              </PopoverContent>
                            </Popover>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="md:col-span-2">
                        <FormField
                          control={form.control}
                          name="isUrgentSale"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                              <FormControl>
                                <Checkbox
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                />
                              </FormControl>
                              <FormLabel>This is an urgent sale</FormLabel>
                            </FormItem>
                          )}
                        />
                      </div>
                    </>
                  )}

                  {/* Warranty & Selling Info Fields */}
                  {section.title === "Warranty & Selling Info" && (
                    <>
                      <FormField
                        control={form.control}
                        name="hasWarranty"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <FormLabel>Product has warranty</FormLabel>
                          </FormItem>
                        )}
                      />

                      {watchedValues.hasWarranty && (
                        <FormField
                          control={form.control}
                          name="warrantyExpiration"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Warranty Expiration</FormLabel>
                              <Popover>
                                <PopoverTrigger asChild>
                                  <FormControl>
                                    <Button
                                      variant="outline"
                                      className="w-full pl-3 text-left text-black font-normal bg-transparent"
                                    >
                                      {field.value ? (
                                        format(field.value, "PPP")
                                      ) : (
                                        <span>Pick a date</span>
                                      )}
                                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                    </Button>
                                  </FormControl>
                                </PopoverTrigger>
                                <PopoverContent
                                  className="w-auto p-0"
                                  align="start"
                                >
                                  <Calendar
                                    mode="single"
                                    selected={field.value}
                                    onSelect={field.onChange}
                                    className="w-full"
                                  />
                                </PopoverContent>
                              </Popover>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      )}

                      <div className="md:col-span-2">
                        <FormField
                          control={form.control}
                          name="reasonForSelling"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Reason for Selling</FormLabel>
                              <FormControl>
                                <Textarea
                                  placeholder="Why are you selling this item?"
                                  className="min-h-[100px]"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </>
                  )}
                </div>
              </motion.div>
            ))}

            {/* Attributes Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-white rounded-lg p-6 shadow-sm border"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold">Additional Attributes</h2>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => appendAttribute({ key: "", value: "" })}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Attribute
                </Button>
              </div>

              <div className="space-y-4">
                {attributeFields.map((field, index) => (
                  <div key={field.id} className="flex items-center space-x-4">
                    <FormField
                      control={form.control}
                      name={`attributes.${index}.key`}
                      render={({ field }) => (
                        <FormItem className="flex-1">
                          <FormControl>
                            <Input placeholder="Attribute name" {...field} />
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
                            <Input placeholder="Attribute value" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button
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
            </motion.div>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="flex flex-col sm:flex-row gap-4 justify-end"
            >
              <Button
                type="button"
                onClick={form.handleSubmit(handleSubmit)}
                disabled={(isPending || isUpdating || productLoading) || !form.formState.isValid}
                className="sm:w-auto w-full"
              >
                {(isPending || isUpdating)? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {mode === "edit" ? "Updating..." : "Publishing..."}
                  </>
                ) : (
                  mode === "edit" ? "Update Product" : "Publish Product"
                )}
              </Button>
            </motion.div>
          </form>
        </Form>
      </div>

      {/* Preview Panel */}
      <div className="lg:col-span-1">
        <ProductPreview data={watchedValues} />
      </div>
    </div>
  );
}
