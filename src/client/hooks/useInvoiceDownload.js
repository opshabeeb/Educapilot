// hooks/useInvoiceDownload.js
import { useCallback, useState } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { toast } from 'sonner';

export const useInvoiceDownload = () => {
  const [isGenerating, setIsGenerating] = useState(false);

  const downloadInvoice = useCallback(async (invoiceRef, orderNumber) => {
    if (!invoiceRef.current) {
      toast.error('Invoice template not found');
      return;
    }

    setIsGenerating(true);
    toast.loading('Generating invoice...', { id: 'invoice-generation' });

    try {
      // Get the invoice element
      const element = invoiceRef.current;
      
      // Temporarily show the invoice if it's hidden
      const originalDisplay = element.style.display;
      element.style.display = 'block';

      // Generate canvas from HTML
      const canvas = await html2canvas(element, {
        scale: 2, // Higher quality
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: element.scrollWidth,
        windowHeight: element.scrollHeight,
      });

      // Restore original display
      element.style.display = originalDisplay;

      // Calculate PDF dimensions
      const imgWidth = 210; // A4 width in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      // Create PDF
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      // Add image to PDF
      const imgData = canvas.toDataURL('image/png');
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);

      // Save PDF
      pdf.save(`invoice-${orderNumber}.pdf`);

      toast.success('Invoice downloaded successfully!', { id: 'invoice-generation' });
    } catch (error) {
      console.error('Error generating invoice:', error);
      toast.error('Failed to generate invoice. Please try again.', { id: 'invoice-generation' });
    } finally {
      setIsGenerating(false);
    }
  }, []);

  return {
    downloadInvoice,
    isGenerating,
  };
};

export default useInvoiceDownload;