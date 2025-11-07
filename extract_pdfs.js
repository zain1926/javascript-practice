const fs = require('fs');
const pdf = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');

async function extractPDFContent(filePath) {
    try {
        const dataBuffer = fs.readFileSync(filePath);
        
        // Extract text content
        const data = await pdf(dataBuffer);
        
        // Also try to extract form fields using pdf-lib
        const pdfDoc = await PDFDocument.load(dataBuffer);
        const form = pdfDoc.getForm();
        const fields = form.getFields();
        
        const formData = {};
        fields.forEach(field => {
            const name = field.getName();
            const type = field.constructor.name;
            let value = null;
            
            try {
                if (type === 'PDFTextField') {
                    value = field.getText();
                } else if (type === 'PDFCheckBox') {
                    value = field.isChecked();
                } else if (type === 'PDFRadioGroup') {
                    value = field.getSelected();
                } else if (type === 'PDFDropdown') {
                    value = field.getSelected();
                }
            } catch (e) {
                // Field might not have a value
            }
            
            formData[name] = {
                type: type,
                value: value
            };
        });
        
        return {
            text: data.text,
            numpages: data.numpages,
            info: data.info,
            formFields: formData,
            numFormFields: fields.length
        };
    } catch (error) {
        console.error(`Error processing ${filePath}:`, error.message);
        return null;
    }
}

async function main() {
    console.log('=== EXTRACTING info.pdf ===\n');
    const infoData = await extractPDFContent('/vercel/sandbox/uploads/info.pdf');
    if (infoData) {
        console.log('TEXT CONTENT:');
        console.log(infoData.text);
        console.log('\n--- INFO METADATA ---');
        console.log('Pages:', infoData.numpages);
        console.log('Form Fields:', infoData.numFormFields);
        if (infoData.numFormFields > 0) {
            console.log('\nFORM FIELDS:');
            console.log(JSON.stringify(infoData.formFields, null, 2));
        }
    }
    
    console.log('\n\n=== EXTRACTING bkd.pdf ===\n');
    const bkdData = await extractPDFContent('/vercel/sandbox/uploads/bkd.pdf');
    if (bkdData) {
        console.log('TEXT CONTENT:');
        console.log(bkdData.text);
        console.log('\n--- BKD METADATA ---');
        console.log('Pages:', bkdData.numpages);
        console.log('Form Fields:', bkdData.numFormFields);
        if (bkdData.numFormFields > 0) {
            console.log('\nFORM FIELDS:');
            console.log(JSON.stringify(bkdData.formFields, null, 2));
        }
    }
}

main().catch(console.error);
