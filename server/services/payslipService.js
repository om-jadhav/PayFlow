
import PDFDocument from "pdfkit";

const formatCurrency = (amount) => {
    return `INR ${Number(amount || 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}`;
};

const formatMonth = (month, year) => {
    return new Date(year, month - 1).toLocaleString("en-IN", {
        month: "long",
        year: "numeric"
    });
};

export const generatePayslipPDF = (payroll, res) => {
    const doc = new PDFDocument({
        size: "A4",
        margin: 50
    });

    // Set PDF download headers
    const filename =
        `Payslip-${payroll.employeeSnapshot.employeeCode}-${payroll.month}-${payroll.year}.pdf`;

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
        "Content-Disposition",
        `attachment; filename="${filename}"`
    );

    doc.pipe(res);

    // Company heading
    doc
        .fontSize(22)
        .font("Helvetica-Bold")
        .text("PAYFLOW", { align: "center" });

    doc
        .moveDown(0.3)
        .fontSize(10)
        .font("Helvetica")
        .fillColor("#555555")
        .text("Employee Salary Payslip", { align: "center" });

    doc.moveDown();

    // Payslip period and status
    doc
        .fillColor("#000000")
        .fontSize(13)
        .font("Helvetica-Bold")
        .text(`Payslip for ${formatMonth(payroll.month, payroll.year)}`);

    doc
        .moveDown(0.5)
        .fontSize(10)
        .font("Helvetica")
        .text(`Status: ${payroll.status.toUpperCase()}`);

    doc.moveDown();

    // Employee information
    doc
        .fontSize(13)
        .font("Helvetica-Bold")
        .text("Employee Information");

    doc.moveDown(0.5);

    const employee = payroll.employeeSnapshot;

    const employeeDetails = [
        ["Employee Code", employee.employeeCode],
        ["Employee Name", employee.fullName],
        ["Email", employee.email || "N/A"],
        ["Department", employee.department || "N/A"],
        ["Designation", employee.designation || "N/A"]
    ];

    employeeDetails.forEach(([label, value]) => {
        doc
            .fontSize(10)
            .font("Helvetica-Bold")
            .text(`${label}: `, { continued: true })
            .font("Helvetica")
            .text(String(value));
    });

    doc.moveDown();

    // Earnings breakdown
    doc
        .fontSize(13)
        .font("Helvetica-Bold")
        .text("Earnings Breakdown");

    doc.moveDown(0.5);

    const earnings = [
        ["Basic Salary", payroll.earnings.basic],
        ["HRA", payroll.earnings.hra],
        ["Allowances", payroll.earnings.allowances],
        ["Bonus", payroll.earnings.bonus]
    ];

    earnings.forEach(([label, amount]) => {
        doc
            .fontSize(10)
            .font("Helvetica")
            .text(label, 60, doc.y, { continued: true })
            .text(formatCurrency(amount), { align: "right" });
    });

    doc.moveDown(0.5);

    doc
        .font("Helvetica-Bold")
        .text("Gross Salary", 60, doc.y, { continued: true })
        .text(formatCurrency(payroll.grossSalary), { align: "right" });

    doc.moveDown();

    // Deductions
    doc
        .fontSize(13)
        .font("Helvetica-Bold")
        .text("Deductions");

    doc.moveDown(0.5);

    doc
        .fontSize(10)
        .font("Helvetica")
        .text("Total Deductions", 60, doc.y, { continued: true })
        .text(formatCurrency(payroll.deductions), { align: "right" });

    doc.moveDown();

    // Net salary
    doc
        .rect(50, doc.y, 495, 45)
        .fill("#E8F5E9");

    doc
        .fillColor("#14532D")
        .fontSize(13)
        .font("Helvetica-Bold")
        .text(
            `NET SALARY: ${formatCurrency(payroll.netSalary)}`,
            60,
            doc.y + 15,
            { width: 475, align: "center" }
        );

    doc.moveDown(5);

    // Footer
    doc
        .fillColor("#555555")
        .fontSize(9)
        .font("Helvetica")
        .text(
            "This is a computer-generated payslip and does not require a signature.",
            { align: "center" }
        );

    doc.end();
};
