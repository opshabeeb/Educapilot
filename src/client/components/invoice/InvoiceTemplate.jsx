import React from "react";
import {
  Page,
  Text,
  View,
  Document,
  StyleSheet,
  Image,
} from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 11,
    fontFamily: "Helvetica",
    backgroundColor: "#FFFFFF",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 30,
    paddingBottom: 20,
    borderBottomWidth: 2,
    borderBottomColor: "#2563EB",
  },
  logo: {
    width: 120,
    height: 40,
    objectFit: "contain",
  },
  companyInfo: {
    fontSize: 9,
    color: "#666",
    lineHeight: 1.4,
  },
  invoiceTitle: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#1F2937",
    marginBottom: 5,
  },
  invoiceNumber: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 3,
  },
  metaInfo: {
    textAlign: "right",
    fontSize: 10,
  },
  statusBadge: {
    backgroundColor: "#DEF7EC",
    color: "#03543F",
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 12,
    fontSize: 9,
    fontWeight: "bold",
    marginTop: 8,
    alignSelf: "flex-end",
  },
  addressSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 30,
  },
  addressBox: {
    width: "48%",
    backgroundColor: "#F9FAFB",
    padding: 15,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: "#2563EB",
  },
  addressLabel: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#2563EB",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  addressText: {
    fontSize: 10,
    color: "#374151",
    lineHeight: 1.5,
  },
  table: {
    marginTop: 20,
    marginBottom: 20,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#1F2937",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  tableHeaderText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 10,
    textTransform: "uppercase",
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  tableRowAlt: {
    backgroundColor: "#F9FAFB",
  },
  col1: { width: "45%" },
  col2: { width: "15%", textAlign: "center" },
  col3: { width: "20%", textAlign: "right" },
  col4: { width: "20%", textAlign: "right" },
  productName: {
    fontSize: 10,
    color: "#111827",
    fontWeight: "bold",
    marginBottom: 2,
  },
  productSku: {
    fontSize: 8,
    color: "#6B7280",
  },
  summarySection: {
    marginTop: 20,
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  summaryBox: {
    width: "40%",
    backgroundColor: "#F9FAFB",
    padding: 20,
    borderRadius: 8,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
    fontSize: 10,
  },
  summaryLabel: {
    color: "#6B7280",
  },
  summaryValue: {
    color: "#111827",
    fontWeight: "bold",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 12,
    marginTop: 12,
    borderTopWidth: 2,
    borderTopColor: "#2563EB",
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#111827",
  },
  totalValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#2563EB",
  },
  footer: {
    position: "absolute",
    bottom: 40,
    left: 50,
    right: 50,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  notes: {
    fontSize: 9,
    color: "#6B7280",
    lineHeight: 1.4,
    marginBottom: 15,
  },
  footerText: {
    fontSize: 8,
    color: "#9CA3AF",
    textAlign: "center",
  },
});

const shippingAddress = {
  name: "ABC Corp",
  addressLine1: "ABC xyz",
  street: "high street 123",
  city: "kiyal",
  district: "new jersey",
  state: "miami",
  pincode: "007700",
  phone: "9990009900",
};

const InvoiceTemplate = ({ data }) => (
  <Document>
    <Page size="A4" style={styles.page}>
      {/* Header with Logo */}
      <View style={styles.header}>
        <View>
          <Image
            style={styles.logo}
            src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 60'%3E%3Crect fill='%232563EB' width='200' height='60' rx='8'/%3E%3Ctext x='20' y='38' font-family='Arial' font-size='24' font-weight='bold' fill='white'%3EYOUR LOGO%3C/text%3E%3C/svg%3E"
          />
        </View>

        <View>
          <Text style={styles.invoiceTitle}>INVOICE</Text>
          <Text style={styles.invoiceNumber}>#{data.orderNumber}</Text>
          <View style={styles.metaInfo}>
            <Text>Date: {new Date(data.createdAt).toLocaleDateString()}</Text>
            <Text style={styles.statusBadge}>{data.orderStatus}</Text>
          </View>
        </View>
      </View>

      {/* Billing and Shipping Addresses */}
      <View style={styles.addressSection}>
        <View style={styles.addressBox}>
          <Text style={styles.addressLabel}>Bill To</Text>
          <Text
            style={[
              styles.addressText,
              { fontWeight: "bold", marginBottom: 4 },
            ]}
          >
            {data.billingAddress.name}
          </Text>
          <Text style={styles.addressText}>
            {data.billingAddress.addressLine1}
          </Text>
          <Text style={styles.addressText}>
            {data.billingAddress.city}, {data.billingAddress.state}{" "}
            {data.billingAddress.pincode}
          </Text>
          <Text style={[styles.addressText, { marginTop: 4 }]}>
            {data.billingAddress.phone}
          </Text>
        </View>

        <View style={styles.addressBox}>
          <Text style={styles.addressLabel}>Ship From</Text>
          <View style={{ marginTop: 10 }}>
            <CompanyAddress address={shippingAddress} />
          </View>
        </View>
      </View>

      {/* Items Table */}
      <View style={styles.table}>
        <View style={styles.tableHeader}>
          <Text style={[styles.tableHeaderText, styles.col1]}>Product</Text>
          <Text style={[styles.tableHeaderText, styles.col2]}>Quantity</Text>
          <Text style={[styles.tableHeaderText, styles.col3]}>Unit Price</Text>
          <Text style={[styles.tableHeaderText, styles.col4]}>Total</Text>
        </View>

        {data.items.map((item, index) => (
          <View
            key={index}
            style={[styles.tableRow, index % 2 === 1 && styles.tableRowAlt]}
          >
            <View style={styles.col1}>
              <Text style={styles.productName}>{item.productName}</Text>
              <Text style={styles.productSku}>SKU: {item.variantSku}</Text>
            </View>
            <Text style={[styles.addressText, styles.col2]}>
              {item.quantity}
            </Text>
            <Text style={[styles.addressText, styles.col3]}>
              AED {item.price.toFixed(2)}
            </Text>
            <Text style={[styles.summaryValue, styles.col4]}>
              AED {item.subtotal.toFixed(2)}
            </Text>
          </View>
        ))}
      </View>

      {/* Summary Section */}
      <View style={styles.summarySection}>
        <View style={styles.summaryBox}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal:</Text>
            <Text style={styles.summaryValue}>
              AED {data.pricing.subtotal.toFixed(2)}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Shipping:</Text>
            <Text style={styles.summaryValue}>
              AED {data.pricing.shippingCharge.toFixed(2)}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Tax:</Text>
            <Text style={styles.summaryValue}>
              AED {data.pricing.tax.toFixed(2)}
            </Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total:</Text>
            <Text style={styles.totalValue}>
              AED {data.pricing.totalAmount.toFixed(2)}
            </Text>
          </View>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        {data.notes?.customer && (
          <Text style={styles.notes}>
            <Text style={{ fontWeight: "bold" }}>Note: </Text>
            {data.notes.customer}
          </Text>
        )}
        <Text style={styles.footerText}>
          Thank you for your business! • For questions, contact us at
          support@company.com
        </Text>
      </View>
    </Page>
  </Document>
);

export default InvoiceTemplate;

const CompanyAddress = ({ address }) => (
  <View>
    <Text style={{ fontSize: 11, fontWeight: "bold", marginBottom: 4 }}>
      {address.name}
    </Text>

    <Text style={styles.companyInfo}>{address.addressLine1}</Text>

    <Text style={styles.companyInfo}>
      {address.street}, {address.city}
    </Text>

    <Text style={styles.companyInfo}>
      {address.district}, {address.state} - {address.pincode}
    </Text>

    <Text style={[styles.companyInfo, { marginTop: 4 }]}>
      Phone: {address.phone}
    </Text>
  </View>
);
