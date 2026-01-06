import React, { useState, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import ReactCrop, { centerCrop, makeAspectCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";

function ImageUploadModal({ open, onOpenChange, onImageSaved }) {
  const [uploadType, setUploadType] = useState("upload");
  const [imageUrl, setImageUrl] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [crop, setCrop] = useState();
  const [completedCrop, setCompletedCrop] = useState();
  const imgRef = useRef(null);

  const resetModal = () => {
    setUploadType("upload");
    setImageUrl("");
    setSelectedFile(null);
    setPreviewUrl("");
    setCrop(undefined);
    setCompletedCrop(undefined);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleUrlLoad = () => {
    if (imageUrl) setPreviewUrl(imageUrl);
  };

  const onImageLoad = (e) => {
    const { width, height } = e.currentTarget;
    const crop = centerCrop(
      makeAspectCrop({ unit: "%", width: 90 }, 1, width, height),
      width,
      height
    );
    setCrop(crop);
  };

  const getCroppedImage = async () => {
    if (!completedCrop || !imgRef.current) return null;

    const image = imgRef.current;
    const canvas = document.createElement("canvas");

    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;

    canvas.width = completedCrop.width;
    canvas.height = completedCrop.height;

    const ctx = canvas.getContext("2d");

    ctx.drawImage(
      image,
      completedCrop.x * scaleX,
      completedCrop.y * scaleY,
      completedCrop.width * scaleX,
      completedCrop.height * scaleY,
      0,
      0,
      completedCrop.width,
      completedCrop.height
    );

    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (!blob) return resolve(null);
        resolve(
          new File([blob], "cropped-image.jpg", {
            type: "image/jpeg",
          })
        );
      }, "image/jpeg");
    });
  };

  const handleSave = async () => {
    let imageData;

    if (uploadType === "url") {
      imageData = {
        type: "url",
        url: imageUrl,
      };
    } else {
      const file = completedCrop ? await getCroppedImage() : selectedFile;

      imageData = {
        type: "file",
        file,
      };
    }

    onImageSaved(imageData);
    onOpenChange(false);
    resetModal();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && resetModal()}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Image</DialogTitle>
          <DialogDescription>Upload image or paste image URL</DialogDescription>
        </DialogHeader>

        <RadioGroup value={uploadType} onValueChange={setUploadType}>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="upload" id="upload" />
            <Label htmlFor="upload">Upload</Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="url" id="url" />
            <Label htmlFor="url">Image URL</Label>
          </div>
        </RadioGroup>

        {uploadType === "upload" ? (
          <Input type="file" accept="image/*" onChange={handleFileChange} />
        ) : (
          <div className="flex gap-2">
            <Input
              placeholder="Paste image URL"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
            <Button onClick={handleUrlLoad}>Load</Button>
          </div>
        )}

        {previewUrl && (
          <div className="mt-4 border rounded p-3">
            <ReactCrop
              crop={crop}
              onChange={(c) => setCrop(c)}
              onComplete={(c) => setCompletedCrop(c)}
              aspect={1}
            >
              <img
                ref={imgRef}
                src={previewUrl}
                onLoad={onImageLoad}
                className="max-h-96 mx-auto"
              />
            </ReactCrop>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!previewUrl}>
            Save Image
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default ImageUploadModal;
