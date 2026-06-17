# Resume Download Setup Guide

There are 3 ways to set up resume downloads. Choose one based on your preference:

---

## Option 1: Host Resume File Directly (Easiest)
**Best for**: Simple, static PDF file

### Steps:
1. **Add your resume to the project**:
   ```
   your-portfolio/
   ├── index.html
   ├── resume.pdf          ← ADD YOUR RESUME HERE
   ├── netlify.toml
   └── netlify/
   ```

2. **Update the download button in `index.html`**:
   
   Find this line:
   ```html
   <a href="#" class="btn-secondary" id="downloadResume">
     ↓ Download Resume
   </a>
   ```

   Replace the JavaScript handler at the bottom with:
   ```javascript
   document.getElementById('downloadResume').addEventListener('click', (e) => {
     e.preventDefault();
     // Direct download - no backend needed
     const link = document.createElement('a');
     link.href = '/resume.pdf';
     link.download = 'Jawahar_S_Resume.pdf';
     document.body.appendChild(link);
     link.click();
     document.body.removeChild(link);
   });
   ```

3. **Push to Netlify** - done!

**Pros**: Simple, free, instant  
**Cons**: Everyone can see the PDF URL in browser

---

## Option 2: Track Downloads (With Analytics)
**Best for**: Want to know who downloaded your resume

### Create a serverless function:

**File: `netlify/functions/download-resume.js`**
```javascript
export async function handler(event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method not allowed' };
  }

  try {
    const data = JSON.parse(event.body);
    const { email, name } = data;

    // Log to Firebase (optional)
    console.log(`Resume downloaded by: ${name} (${email})`);

    // Return the file path
    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        downloadUrl: '/resume.pdf',
        message: 'Resume ready to download'
      })
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
}
```

Update HTML button:
```javascript
document.getElementById('downloadResume').addEventListener('click', async (e) => {
  e.preventDefault();
  
  const email = prompt('Enter your email (optional, to track downloads):');
  
  try {
    const res = await fetch('/api/download-resume', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Portfolio Visitor',
        email: email || 'anonymous'
      })
    });

    if (res.ok) {
      const data = await res.json();
      // Trigger download
      const link = document.createElement('a');
      link.href = data.downloadUrl;
      link.download = 'Jawahar_S_Resume.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  } catch (err) {
    console.error('Download failed:', err);
    // Fallback to direct download
    window.open('/resume.pdf', '_blank');
  }
});
```

**Pros**: Track who downloads, analytics-friendly  
**Cons**: Slightly more complex

---

## Option 3: Host on Cloud Storage (Most Professional)
**Best for**: Large file, want CDN speed, want versioning

### Using Google Cloud Storage:

1. **Upload resume to Google Cloud Storage**:
   - Go to [console.cloud.google.com](https://console.cloud.google.com)
   - Create a bucket: `jawahar-portfolio-resumes`
   - Upload `resume.pdf`
   - Make file public (set permissions)
   - Copy public URL

2. **Update HTML**:
   ```javascript
   document.getElementById('downloadResume').addEventListener('click', (e) => {
     e.preventDefault();
     window.open('https://storage.googleapis.com/jawahar-portfolio-resumes/resume.pdf', '_blank');
   });
   ```

**Pros**: Professional, fast CDN, easy updates, storage separate from code  
**Cons**: Need Google Cloud account

---

## My Recommendation:

**Start with Option 1** (simplest):
1. Rename your resume to `resume.pdf`
2. Put it in the root folder next to `index.html`
3. Use the JavaScript download handler below
4. Test locally: Open `index.html` in browser, click download
5. Push to Netlify

---

## Updated JavaScript for Option 1:

Replace this in `index.html`:
```javascript
// ── DOWNLOAD RESUME ──
document.getElementById('downloadResume').addEventListener('click', (e) => {
  e.preventDefault();
  const link = document.createElement('a');
  link.href = '/resume.pdf';
  link.download = 'Jawahar_S_Resume.pdf';  // Name user sees when saving
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
});
```

---

## File Structure After Setup:

```
your-portfolio/
├── index.html                    ← Your site
├── resume.pdf                    ← YOUR ACTUAL RESUME
├── netlify.toml
└── netlify/
    └── functions/
        ├── contact.js
        └── package.json
```

---

## Testing Locally:

1. Save your resume as `resume.pdf` in the same folder as `index.html`
2. Open `index.html` in your browser
3. Click the "Download Resume" button
4. Should prompt to save `Jawahar_S_Resume.pdf`

---

## Troubleshooting:

### "File not found" when clicking
- Check resume.pdf is in **root folder** (same level as index.html)
- Not in a subfolder
- Filename is exactly `resume.pdf` (lowercase)

### Download still not working after push to Netlify
- Check **Deployments** tab — does your resume appear in file list?
- Try hard refresh (Ctrl+Shift+R or Cmd+Shift+R)

### Resume file too large?
- Compress PDF: use [ilovepdf.com/compress-pdf](https://ilovepdf.com/compress-pdf)
- Keep under 5MB for fast downloads

---

## Want to Update Resume Later?

**Option 1**: 
- Replace `resume.pdf` file in folder
- Push to Netlify
- Done (no code changes)

**Option 3**: 
- Upload new file to Cloud Storage bucket
- Done (no code changes)

---

Choose your approach and let me know if you need help!
