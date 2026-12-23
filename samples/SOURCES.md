# Test-image sources and licences

The bundled photographs are real test inputs, not generated detections. AQUALENS annotations are derived outputs from the model. The 1280-pixel versions were downloaded from Wikimedia Commons thumbnails; no content was manually added or removed.

| File | Source and creator | Licence | Local use |
|---|---|---|---|
| `marine_trash_beach.jpg` | [Beach strewn with plastic debris](https://commons.wikimedia.org/wiki/File:Beach_strewn_with_plastic_debris_(8080500982).jpg), Susan White / U.S. Fish and Wildlife Service Headquarters | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | Visible beach-debris functional test |
| `multiple_waste_beach.jpg` | [Beach trash](https://commons.wikimedia.org/wiki/File:Beach_trash_(30870156434).jpg), Justin Dolske | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) | Multiple-debris functional test |
| `ocean_no_visible_trash.jpg` | [Ocean waves beach](https://commons.wikimedia.org/wiki/File:Ocean_waves_beach.jpg), Jon Sullivan | Public domain, per source page | No-clearly-visible-waste functional test |
| `coral_reef_clean.jpg` | [Underwater photo of coral reef](https://commons.wikimedia.org/wiki/File:Underwater_photo_of_coral_reef.jpg), Jerry Reid / U.S. Fish and Wildlife Service | Public domain, per source page | Coral-reef functional input |
| `marine_fish.jpg` | [Chromis reef fish and staghorn coral underwater scenic](https://commons.wikimedia.org/wiki/File:Chromis_reef_fish_and_staghorn_coral_underwater_scenic.jpg), U.S. Fish and Wildlife Service source collection | Public-domain/CC0 dedication listed by the [source collection mirror](https://www.hippopx.com/en/scenic-coral-staghorn-fish-reef-chromis-underwater-236592); verify the Commons page before redistribution | Marine-animal/non-waste test |
| `blurry_marine_trash.jpg` | Derived locally from `marine_trash_beach.jpg` with Pillow Gaussian blur radius 5 | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/); adaptation noted here | Blur robustness test |
| `low_light_waste.jpg` | Derived locally from `multiple_waste_beach.jpg` with brightness multiplier 0.22 | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/); adaptation noted here | Low-light robustness test |

## Attribution for annotated outputs

When presenting annotated versions, credit AQUALENS/FathomNet for model annotations and retain the relevant photograph attribution and licence. These source descriptions are not labelled ground truth. A visible scene label such as “no visible trash” is a test intention, not an accuracy annotation.

## Invalid and oversized cases

The invalid-input and oversized tests are generated locally as byte streams by `run_functional_tests.py`; they are not external photographs and are not bundled as large files.
