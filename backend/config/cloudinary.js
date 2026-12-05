
const cloudinary = require("cloudinary").v2;

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true
});

function assertCloudinaryConfigured() {
    const missing = [
        "CLOUDINARY_CLOUD_NAME",
        "CLOUDINARY_API_KEY",
        "CLOUDINARY_API_SECRET"
    ].filter((key) => !process.env[key]);

    if (missing.length) {
        throw new Error(
            `Missing Cloudinary environment variables: ${missing.join(", ")}`
        );
    }
}

function uploadImageBuffer(buffer, options = {}) {
    assertCloudinaryConfigured();

    if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
        return Promise.reject(
            new Error("The uploaded image is empty or invalid.")
        );
    }

    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: options.folder || "skillspace",
                resource_type: "image",
                timeout: 120000,
                transformation: [
                    {
                        quality: "auto",
                        fetch_format: "auto"
                    }
                ]
            },
            (error, result) => {
                if (error) {
                    console.error("CLOUDINARY UPLOAD ERROR:", {
                        message: error.message,
                        http_code: error.http_code,
                        name: error.name
                    });

                    return reject(error);
                }

                if (!result || !result.secure_url) {
                    return reject(
                        new Error(
                            "Cloudinary did not return a secure image URL."
                        )
                    );
                }

                resolve(result);
            }
        );

        stream.on("error", (error) => {
            console.error("CLOUDINARY STREAM ERROR:", error.message);
            reject(error);
        });

        stream.end(buffer);
    });
}

module.exports = {
    cloudinary,
    uploadImageBuffer,
    assertCloudinaryConfigured
};
