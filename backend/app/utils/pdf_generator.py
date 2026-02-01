"""
PDF receipt generation utility using ReportLab.
"""
from datetime import datetime
from io import BytesIO
from typing import Any

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

from app.models.payment import PaymentHistory


def generate_payment_receipt(payment: PaymentHistory) -> bytes:
    """
    Generate a PDF receipt for a payment.

    Args:
        payment: PaymentHistory object containing payment details

    Returns:
        bytes: PDF file content
    """
    # Create a buffer to hold the PDF
    buffer = BytesIO()

    # Create the PDF document
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=72,
        leftMargin=72,
        topMargin=72,
        bottomMargin=18,
    )

    # Container for PDF elements
    elements = []

    # Define styles
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "CustomTitle",
        parent=styles["Heading1"],
        fontSize=24,
        textColor=colors.HexColor("#6366f1"),
        spaceAfter=30,
        alignment=1,  # Center alignment
    )

    heading_style = ParagraphStyle(
        "CustomHeading",
        parent=styles["Heading2"],
        fontSize=14,
        textColor=colors.HexColor("#1f2937"),
        spaceAfter=12,
    )

    # Add title
    title = Paragraph("PAYMENT RECEIPT", title_style)
    elements.append(title)
    elements.append(Spacer(1, 0.2 * inch))

    # Add receipt number and date
    receipt_info = [
        ["Receipt Number:", payment.receipt_number],
        ["Payment Date:", payment.payment_date.strftime("%B %d, %Y")],
        ["Generated On:", datetime.now().strftime("%B %d, %Y %I:%M %p")],
    ]

    receipt_table = Table(receipt_info, colWidths=[2 * inch, 3.5 * inch])
    receipt_table.setStyle(
        TableStyle(
            [
                ("FONT", (0, 0), (0, -1), "Helvetica-Bold", 10),
                ("FONT", (1, 0), (1, -1), "Helvetica", 10),
                ("TEXTCOLOR", (0, 0), (-1, -1), colors.HexColor("#1f2937")),
                ("ALIGN", (0, 0), (-1, -1), "LEFT"),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
            ]
        )
    )
    elements.append(receipt_table)
    elements.append(Spacer(1, 0.3 * inch))

    # Add student and fee information section
    section_heading = Paragraph("Student & Fee Information", heading_style)
    elements.append(section_heading)

    student_name = payment.fee_record.student.student_name
    roll_number = payment.fee_record.student.roll_number
    class_grade = payment.fee_record.student.class_grade
    section = payment.fee_record.student.section or "N/A"

    fee_name = payment.fee_record.fee_structure.fee_name
    fee_type = payment.fee_record.fee_structure.fee_type.value.title()
    academic_term = payment.fee_record.fee_structure.academic_term

    student_info = [
        ["Student Name:", student_name],
        ["Roll Number:", roll_number],
        ["Class:", f"{class_grade} - {section}"],
        ["", ""],
        ["Fee Name:", fee_name],
        ["Fee Type:", fee_type],
        ["Academic Term:", academic_term],
    ]

    student_table = Table(student_info, colWidths=[2 * inch, 3.5 * inch])
    student_table.setStyle(
        TableStyle(
            [
                ("FONT", (0, 0), (0, -1), "Helvetica-Bold", 10),
                ("FONT", (1, 0), (1, -1), "Helvetica", 10),
                ("TEXTCOLOR", (0, 0), (-1, -1), colors.HexColor("#1f2937")),
                ("ALIGN", (0, 0), (-1, -1), "LEFT"),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
            ]
        )
    )
    elements.append(student_table)
    elements.append(Spacer(1, 0.3 * inch))

    # Add payment details section
    payment_heading = Paragraph("Payment Details", heading_style)
    elements.append(payment_heading)

    payment_method = payment.payment_method.value.replace("_", " ").title()
    transaction_ref = payment.transaction_reference or "N/A"

    payment_details = [
        ["Amount Paid:", f"₹{payment.amount_paid:,.2f}"],
        ["Payment Method:", payment_method],
        ["Transaction Reference:", transaction_ref],
        ["Received By:", payment.receiver.full_name],
    ]

    payment_table = Table(payment_details, colWidths=[2 * inch, 3.5 * inch])
    payment_table.setStyle(
        TableStyle(
            [
                ("FONT", (0, 0), (0, -1), "Helvetica-Bold", 10),
                ("FONT", (1, 0), (1, -1), "Helvetica", 10),
                ("TEXTCOLOR", (0, 0), (-1, -1), colors.HexColor("#1f2937")),
                ("ALIGN", (0, 0), (-1, -1), "LEFT"),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
            ]
        )
    )
    elements.append(payment_table)
    elements.append(Spacer(1, 0.3 * inch))

    # Add balance information
    balance_heading = Paragraph("Balance Information", heading_style)
    elements.append(balance_heading)

    total_due = payment.fee_record.amount_due
    total_paid = payment.fee_record.amount_paid
    remaining = total_due - total_paid

    balance_info = [
        ["Total Fee Amount:", f"₹{total_due:,.2f}"],
        ["Total Amount Paid:", f"₹{total_paid:,.2f}"],
        ["Remaining Balance:", f"₹{remaining:,.2f}"],
        ["Payment Status:", payment.fee_record.payment_status.value.upper()],
    ]

    balance_table = Table(balance_info, colWidths=[2 * inch, 3.5 * inch])
    balance_table.setStyle(
        TableStyle(
            [
                ("FONT", (0, 0), (0, -1), "Helvetica-Bold", 10),
                ("FONT", (1, 0), (1, -1), "Helvetica", 10),
                ("TEXTCOLOR", (0, 0), (-1, -1), colors.HexColor("#1f2937")),
                ("ALIGN", (0, 0), (-1, -1), "LEFT"),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
                # Highlight remaining balance row
                ("BACKGROUND", (0, 2), (-1, 2), colors.HexColor("#fef3c7")),
            ]
        )
    )
    elements.append(balance_table)
    elements.append(Spacer(1, 0.5 * inch))

    # Add remarks if present
    if payment.remarks:
        remarks_heading = Paragraph("Remarks", heading_style)
        elements.append(remarks_heading)
        remarks_text = Paragraph(payment.remarks, styles["Normal"])
        elements.append(remarks_text)
        elements.append(Spacer(1, 0.3 * inch))

    # Add footer
    elements.append(Spacer(1, 0.5 * inch))
    footer_style = ParagraphStyle(
        "Footer",
        parent=styles["Normal"],
        fontSize=9,
        textColor=colors.HexColor("#6b7280"),
        alignment=1,  # Center alignment
    )
    footer_text = (
        "This is a computer-generated receipt and does not require a signature.<br/>"
        "For any queries, please contact the school administration."
    )
    footer = Paragraph(footer_text, footer_style)
    elements.append(footer)

    # Build the PDF
    doc.build(elements)

    # Get the PDF content from the buffer
    pdf_content = buffer.getvalue()
    buffer.close()

    return pdf_content
