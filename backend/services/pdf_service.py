"""PDF Service — generates professional question papers and answer keys."""

import os
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib import colors
from typing import Dict
import uuid

def generate_exam_pdf(data: Dict, output_path: str):
    """
    Generates a professionally formatted PDF from the exam data.
    """
    doc = SimpleDocTemplate(output_path, pagesize=A4)
    styles = getSampleStyleSheet()
    
    # Custom styles
    header_style = ParagraphStyle(
        'HeaderStyle',
        parent=styles['Heading1'],
        alignment=TA_CENTER,
        fontSize=18,
        spaceAfter=12
    )
    
    sub_header_style = ParagraphStyle(
        'SubHeaderStyle',
        parent=styles['Normal'],
        alignment=TA_CENTER,
        fontSize=12,
        spaceAfter=20
    )
    
    section_style = ParagraphStyle(
        'SectionStyle',
        parent=styles['Heading2'],
        fontSize=14,
        color=colors.navy,
        spaceBefore=15,
        spaceAfter=10
    )
    
    question_style = ParagraphStyle(
        'QuestionStyle',
        parent=styles['Normal'],
        fontSize=11,
        spaceBefore=8,
        leftIndent=20
    )

    elements = []

    # Exam Identity Header
    identity = data.get('exam_identity', {})
    elements.append(Paragraph(identity.get('school', 'Standard School'), header_style))
    elements.append(Paragraph(f"Subject: {identity.get('subject', 'N/A')} | Grade: {identity.get('grade', 'N/A')}", sub_header_style))
    
    constraints = data.get('constraints', {})
    elements.append(Paragraph(f"Total Marks: {constraints.get('total_marks', 0)} | Duration: {constraints.get('duration', 0)} mins", sub_header_style))
    elements.append(Spacer(1, 20))

    # Sections & Questions
    for section in data.get('sections', []):
        elements.append(Paragraph(section.get('name', 'Section'), section_style))
        for idx, q in enumerate(section.get('questions', [])):
            text = f"Q{idx+1}. {q.get('text')} ({q.get('marks')} Marks)"
            elements.append(Paragraph(text, question_style))
            
            # MCQs options
            if 'options' in q:
                for opt_idx, opt in enumerate(q['options']):
                    label = chr(65 + opt_idx) # A, B, C, D
                    elements.append(Paragraph(f"&nbsp;&nbsp;&nbsp;&nbsp;{label}) {opt}", question_style))
            
            elements.append(Spacer(1, 10))

    # Answer Key (Final Page)
    elements.append(PageBreak())
    elements.append(Paragraph("Answer Key", header_style))
    elements.append(Spacer(1, 20))
    
    for idx, ak in enumerate(data.get('answer_key', [])):
        elements.append(Paragraph(f"Q{idx+1}: {ak.get('correct_answer')}", question_style))

    doc.build(elements)
    return output_path

def create_output_dir():
    output_dir = "outputs"
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)
    return output_dir

def generate_paper_id():
    return str(uuid.uuid4())
