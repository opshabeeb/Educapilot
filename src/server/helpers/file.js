import fs from "fs";
import path from "path";

export const deleteFile = (filePath) => {
  if (!filePath) {
    console.log("No file path provided for deletion.");
    return {
      filePath: null,
      status: 400, // Bad Request
      message: "File path is required",
    };
  }

  const fileName = path.basename(filePath);
  const absolutePath = path.join("uploads", fileName);
  const result = { filePath: absolutePath };

  try {
    if (fs.existsSync(absolutePath)) {
      fs.unlinkSync(absolutePath);
      result.status = 200; // OK
      result.message = "File deleted successfully";
      console.log("File deleted:", absolutePath);
    } else {
      result.status = 404; // Not Found
      result.message = "File not found";
      console.log("File not found:", absolutePath);
    }
  } catch (error) {
    result.status = 500; // Internal Server Error
    result.message = `Error deleting file: ${error.message}`;
    console.error("Error deleting file:", absolutePath, error);
    // Optionally include error details:
    // result.error = error;
  }

  return result;
};

export const deleteFiles = (filePaths) => {
  if (!filePaths || filePaths.length === 0) {
    console.log("No files provided for deletion.");
    return []; // Return an empty array as there's nothing to process
  }

  return filePaths.map((filePath) => {
    if (!filePath) {
      return {
        filePath: null,
        status: 400, // Bad Request
        message: "Empty file path provided",
      };
    }

    const fileName = path.basename(filePath);
    const absolutePath = path.join("uploads", fileName);
    const result = { filePath: absolutePath };

    try {
      if (fs.existsSync(absolutePath)) {
        fs.unlinkSync(absolutePath);
        result.status = 200; // OK
        result.message = "File deleted successfully";
        console.log("File deleted:", absolutePath);
      } else {
        result.status = 404; // Not Found
        result.message = "File not found";
        console.log("File not found:", absolutePath);
      }
    } catch (error) {
      result.status = 500; // Internal Server Error
      result.message = `Error deleting file: ${error.message}`;
      console.error("Error deleting file:", absolutePath, error);
      // Optionally include error details:
      // result.error = error;
    }

    return result;
  });
};
