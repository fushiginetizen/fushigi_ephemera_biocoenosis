function generateCreditsHTML(assets) {
    let html = `
        <div class="credits-container">
            <style>
                .credits-container {
                    display: grid;
                    grid-template-columns: repeat(4, 1fr);
                    gap: 20px;
                    padding: 20px;
                    font-family: Arial, sans-serif;
                }
                
                .credit-box {
                    border: 1px solid #ccc;
                    border-radius: 8px;
                    padding: 15px;
                    background-color: #f9f9f9;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                }
                
                .credit-box h3 {
                    margin: 0 0 8px 0;
                    font-size: 16px;
                    color: #333;
                }
                
                .credit-type {
                    font-size: 12px;
                    color: #666;
                    margin-bottom: 10px;
                    font-weight: bold;
                }
                
                .credit-item {
                    width: 100%;
                    height: 150px;
                    object-fit: contain;
                    margin-bottom: 10px;
                    background-color: #eee;
                    border-radius: 4px;
                }
                
                .credit-source {
                    font-size: 12px;
                    color: #555;
                    margin-bottom: 8px;
                }
                
                .credit-license {
                    font-size: 11px;
                    color: #888;
                    font-style: italic;
                    margin-bottom: 8px;
                }
                
                .credit-description {
                    font-size: 13px;
                    color: #444;
                    line-height: 1.4;
                }
            </style>
    `;

    assets.forEach(asset => {
        html += `
            <div class="credit-box">
                <h3>${asset.name}</h3>
                <div class="credit-type">${asset.type}</div>
                <img src="${asset.itemUrl}" alt="${asset.name}" class="credit-item" />
                <div class="credit-source"><strong>Source:</strong> ${asset.source}</div>
                <div class="credit-license"><strong>License:</strong> ${asset.license}</div>
                <div class="credit-description">${asset.description}</div>
            </div>
        `;
    });

    html += `</div>`;
    return html;
}

// Example usage:
const assets = [
    { /// Template
        name: "Asset Name",
        type: "Image",
        itemUrl: "path/to/item.file",
        source: "Example Source",
        license: "CC-BY-4.0",
        description: "A brief description of the asset."
    },

    { /// 0001
        name: "Pitted Metal 1 PBR Material",
        type: "PBR Map",
        itemUrl: "path/to/item.file",
        source: "https://freepbr.com/product/pitted-metal-1-pbr-material/",
        license: '"These texture files were created by FreePBR.com and may be used freely in your video games and 3d work at no cost. They may not however be redistributed on other websites or anywhere else other than FreePBR.com. We think that is more than fair. :) We also would greatly appreciate it if some sorrt of credit was given if you do indeed use these textures in a published game. Other than that, keep on creating and have fun. :)"',
        description: "AAA"
    },

    { /// 0002
        name: "Marble 012",
        type: "PBR Map",
        itemUrl: "path/to/item.file",
        source: "https://ambientcg.com/view?id=Marble012",
        license: "Creative Commons CC0 1.0 Universal License",
        description: "Created using <asset name> from ambientCG.com, licensed under the Creative Commons CC0 1.0 Universal License."
    },

    { /// 0003
        name: "Wood 067",
        type: "PBR Map",
        itemUrl: "path/to/item.file",
        source: "https://ambientcg.com/view?id=Wood067",
        license: "Creative Commons CC0 1.0 Universal License",
        description: "Created using <asset name> from ambientCG.com, licensed under the Creative Commons CC0 1.0 Universal License."
    },

    { /// 0004
        name: "Wood 066",
        type: "PBR Map",
        itemUrl: "path/to/item.file",
        source: "https://ambientcg.com/view?id=Wood066",
        license: "Creative Commons CC0 1.0 Universal License",
        description: "Created using <asset name> from ambientCG.com, licensed under the Creative Commons CC0 1.0 Universal License."
    },

    { /// 0005
        name: "Metal 010",
        type: "PBR Map",
        itemUrl: "path/to/item.file",
        source: "https://ambientcg.com/view?id=Metal010",
        license: "Creative Commons CC0 1.0 Universal License",
        description: "Created using <asset name> from ambientCG.com, licensed under the Creative Commons CC0 1.0 Universal License."
    }
];

document.body.innerHTML = generateCreditsHTML(assets);