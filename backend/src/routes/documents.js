const express = require('express');
const PDFDocument = require('pdfkit');
const { Document, Paragraph, TextRun, Packer, AlignmentType } = require('docx');
const auth = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

// Helper: format date safely
const formatDate = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

// GET /api/documents/pdf
router.get('/pdf', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const doc = new PDFDocument({ margin: 50 });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="profile-${user.username}.pdf"`
    );
    doc.pipe(res);

    // Title
    doc.fontSize(26).font('Helvetica-Bold').text('Profile Report', { align: 'center' });
    doc.moveDown(0.5);

    // Divider line
    doc.moveTo(50, doc.y).lineTo(550, doc.y).strokeColor('#6366f1').lineWidth(2).stroke();
    doc.moveDown();

    // Profile fields
    const fields = [
      ['Username', user.username],
      ['Full Name', user.fullName || 'N/A'],
      ['Date of Birth', formatDate(user.dateOfBirth)],
      ['Email', user.email || 'N/A'],
      ['Mobile Number', user.mobileNumber || 'N/A'],
      ['Address', user.address || 'N/A']
    ];

    fields.forEach(([label, value]) => {
      doc.fontSize(12).font('Helvetica-Bold').text(`${label}: `, { continued: true });
      doc.font('Helvetica').text(value);
      doc.moveDown(0.5);
    });

    if (user.uploadedFile?.originalName) {
      doc.moveDown(0.5);
      doc.fontSize(12).font('Helvetica-Bold').text('Uploaded File: ', { continued: true });
      doc.font('Helvetica').text(user.uploadedFile.originalName);
    }

    doc.moveDown(2);
    doc
      .fontSize(10)
      .font('Helvetica')
      .fillColor('#888888')
      .text(`Generated on ${new Date().toLocaleString()}`, { align: 'center' });

    doc.end();
  } catch (error) {
    console.error('PDF generation error:', error);
    if (!res.headersSent) {
      res.status(500).json({ message: 'Error generating PDF' });
    } else {
      res.end();
    }
  }
});

// GET /api/documents/docx
router.get('/docx', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const createField = (label, value) =>
      new Paragraph({
        spacing: { after: 200 },
        children: [
          new TextRun({ text: `${label}: `, bold: true, size: 24, font: 'Calibri' }),
          new TextRun({ text: value || 'N/A', size: 24, font: 'Calibri' })
        ]
      });

    const doc = new Document({
      sections: [
        {
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 400 },
              children: [
                new TextRun({ text: 'Profile Report', bold: true, size: 48, font: 'Calibri' })
              ]
            }),
            createField('Username', user.username),
            createField('Full Name', user.fullName),
            createField('Date of Birth', formatDate(user.dateOfBirth)),
            createField('Email', user.email),
            createField('Mobile Number', user.mobileNumber),
            createField('Address', user.address),
            ...(user.uploadedFile?.originalName
              ? [createField('Uploaded File', user.uploadedFile.originalName)]
              : []),
            new Paragraph({
              spacing: { before: 600 },
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({
                  text: `Generated on ${new Date().toLocaleString()}`,
                  size: 20,
                  color: '888888',
                  italics: true,
                  font: 'Calibri'
                })
              ]
            })
          ]
        }
      ]
    });

    const buffer = await Packer.toBuffer(doc);

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="profile-${user.username}.docx"`
    );
    res.send(buffer);
  } catch (error) {
    console.error('DOCX generation error:', error);
    res.status(500).json({ message: 'Error generating DOCX' });
  }
});

module.exports = router;
