#!/usr/bin/env bash
# Re-download the CC0 source assets used by the storyboard rig (not committed: ~240MB).
set -euo pipefail
cd "$(dirname "$0")/.."
python3 -I scripts/fetch_polyhaven.py assets \
  magnifying_glass_01,standing_picture_frame_01,planter_pot_clay,root_cluster_01,pine_sapling_small,Television_01,Megaphone_01,desk_lamp_arm_01,round_spectacles,clipboard,office_notepads,trowel_01,seeding_tray_01 \
  studio_kontrast_04,monochrome_studio_02 denim_fabric_06,farm_soil
for id in Paper002 Paper003 Paper005 Cork004 Cardboard003; do
  mkdir -p "assets/textures/$id"
  curl -sL "https://ambientcg.com/get?file=${id}_2K-JPG.zip" -o "assets/textures/$id/$id.zip"
  (cd "assets/textures/$id" && unzip -qo "$id.zip" && rm "$id.zip" && rm -f ./*.blend ./*.usdc ./*.tres ./*.mtlx ./*NormalDX.jpg)
done
