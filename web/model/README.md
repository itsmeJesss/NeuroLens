# Detector files go here

The Scan Lab (`scan.html`) looks in this folder for the trained model. To switch the detector on:

1. Open `NeuroLens_Classifier.ipynb` in Google Colab (GPU runtime) and run all cells.
2. Download `neurolens_web_model.zip` from the last cell.
3. Unzip it **into this folder**, so it contains:
   - `meta.json`
   - `neurolens_model.onnx` (and `neurolens_model.json`, the same model as text, for hosts that can't serve `.onnx`)
   - `samples/` with `samples.json` and a few test images
4. Commit and push. Netlify redeploys on its own.

Until these files exist, the Scan Lab still rebuilds and shows scans; it just says the detector isn't installed yet.
