// import ImageKit from "imagekit";
import formidable from "formidable";
import {NextApiRequest, NextApiResponse} from "next";
import {verifyToken} from "@/validators/token-validator";
import {errorHandler, responseHelper} from "@/pages/api/utils/responseHelper";
import fs from "fs/promises";
import {validateRequiredFields} from "@/validators/validations";

export class FileService {
    // private imageKit: ImageKit;
    private readonly req: NextApiRequest;
    private readonly res: NextApiResponse;

    constructor(req: NextApiRequest, res: NextApiResponse) {
        // ImageKit connection disabled while building the UI.
        // this.imageKit = new ImageKit({
        //     publicKey: process.env.IMAGEKIT_PUBLIC_KEY!,
        //     privateKey: process.env.IMAGEKIT_PRIVATE_KEY!,
        //     urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT!
        // })
        this.req = req;
        this.res = res;
    }

    async uploadFiles() {
        try {
            verifyToken({req: this.req, res: this.res});
            const form = formidable({multiples: true, keepExtensions: true});

            form.parse(this.req, async (err, fields, files) => {
                if (err)
                    return responseHelper(this.res, {
                        status: 400,
                        success: false,
                        error: err
                    })

                const uploadedFiles = this.toArray(files.files);

                if (!uploadedFiles.length)
                    return responseHelper(this.res, {
                        status: 400,
                        success: false,
                        message: "Files are required"
                    })

                const buffers = await Promise.all(
                    uploadedFiles.map(async (file) => {
                        const filePath = file.filepath;
                        const buffer = await fs.readFile(filePath);

                        return {file, buffer};
                    })
                )


                const data = await Promise.all(
                    buffers.map(async (file) => {
                        // const uploadResponse = await this.imageKit.upload({
                        //     file: file.buffer,
                        //     fileName: `${Date.now()}_${file.file.originalFilename}`,
                        //     folder: process.env.IMAGEKIT_FOLDER,
                        //     useUniqueFileName: true
                        // })
                        //
                        // return {
                        //     fileId: uploadResponse.fileId,
                        //     url: uploadResponse.url
                        // }

                        // Temporary fake result (nothing is uploaded).
                        return {
                            fileId: `local_${Date.now()}_${file.file.originalFilename}`,
                            url: ""
                        }
                    })
                )

                responseHelper(this.res, {
                    status: 201,
                    success: true,
                    message: "File uploaded successfully",
                    data
                })
            })
        } catch (err) {
            errorHandler(this.res, err);
        }
    }

    async deleteFile(fileId?: string) {
        try {
            verifyToken({req: this.req, res: this.res});
            validateRequiredFields(this.res, {fileId});

            if (fileId) {
                // this.imageKit.deleteFile(fileId).then(res => {
                //     if (res)
                //         return responseHelper(this.res, {
                //             status: 204,
                //             success: true,
                //             message: "File deleted successfully"
                //         })
                // }).catch(err => {
                //     return responseHelper(this.res, {
                //         status: 400,
                //         success: false,
                //         message: err.message
                //     })
                // })

                // Temporary fake success (nothing is deleted).
                return responseHelper(this.res, {
                    status: 204,
                    success: true,
                    message: "File deleted successfully"
                })
            }
        } catch (err) {
            errorHandler(this.res, err);
        }
    }

    private toArray<T>(value: T | T[] | undefined) {
        if (!value) return [];
        return Array.isArray(value) ? value : [value];
    }
}