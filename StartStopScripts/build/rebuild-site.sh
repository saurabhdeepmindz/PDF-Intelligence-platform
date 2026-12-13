#!/bin/bash
# Rebuilds SOW-HTML/Delivery from the project documents with the skill publish-releases-site (site-manifest.json).
# Set SKILLS_DIR to the skills folder when it is not at the default place.
cd "$(dirname "$0")/../.."
export PYTHONIOENCODING=utf8
SKILLS="${SKILLS_DIR:-D:/Saurabh Verma/NewPresales/Skills/Project-Skills}"
python -I "$SKILLS/publish-releases-site/scripts/build_documents_site.py" --project . --manifest site-manifest.json --render-md "$SKILLS/create-epic-lld/scripts/render_md.py" || exit 1
echo REBUILD-DONE
