import { checkSubscription } from "../utils/subscription";
import type { Request, Response, NextFunction } from "express";
import multer from "multer";
import sharp from "sharp";
import type { FileFilterCallback } from "multer";
import Property from "../models/Property";
import AppError from "../utils/AppError";
import { catchAsync } from "../utils/catchAsync";
import { FURNISHED, PROPERTY_STATUS } from "../utils/constants";
import type { IUser } from "../models/User";

// Extend Request type to include user and multer files
interface CustomRequest extends Request {
  user?: IUser;
  files: {
    [fieldname: string]: Express.Multer.File[];
  };
}

const multerStorage = multer.memoryStorage();

const multerFilter = (
  req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback,
) => {
  if (file.mimetype.startsWith("image")) {
    cb(null, true);
  } else {
    cb(
      new AppError("Not an image! Please upload only images", 400) as any,
      false,
    );
  }
};

const upload = multer({
  storage: multerStorage,
  fileFilter: multerFilter,
});

export const uploadPropertyImages = upload.fields([
  { name: "images", maxCount: 3 },
]);

export const resizePropertyImages = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const customReq = req as CustomRequest;
    if (!customReq.files?.images) return next();

    customReq.body.images = [];
    await Promise.all(
      customReq.files.images.map(async (file, i) => {
        // Use user ID if param ID is not available (e.g. during creation)
        const id = req.params.id || customReq.user?._id || "new";
        const filename = `property-${id}-${Date.now()}-${i + 1}.jpeg`;

        await sharp(file.buffer)
          .resize(2000, 1333)
          .toFormat("jpeg")
          .jpeg({ quality: 90 })
          .toFile(`public/img/properties/${filename}`);

        customReq.body.images.push(filename);
      }),
    );

    next();
  },
);

export const createProperty = catchAsync(
  async (req: Request, res: Response, _next: NextFunction) => {
    const customReq = req as CustomRequest;
    const existingProperty = await Property.findOne({
      user: customReq.user?._id,
      isActive: true,
    });

    if (existingProperty) {
      return res
        .status(400)
        .json({ success: false, error: "You already have a property posted" });
    }

    // After resizePropertyImages middleware, req.body.images contains the filenames
    const body = customReq.body;
    const imageUrls = body.images || [];

    const property = new Property({
      description: body.description,
      mobileVisible:
        body.mobileVisible === "true" || body.mobileVisible === true,
      gender: body.gender,
      highlights: Array.isArray(body.highlights)
        ? body.highlights
        : [body.highlights],
      occupancy: body.occupancy,
      rent: parseFloat(body.rent as string) || 0,
      roomType: body.roomType,
      amenities: Array.isArray(body.amenities)
        ? body.amenities
        : [body.amenities],
      furnished: body.furnished || FURNISHED.UNFURNISHED,
      status: PROPERTY_STATUS.ACTIVE,
      images: imageUrls,
      location: body.location,
      user: customReq.user?._id,
    });

    await property.save();

    return res.status(201).json({ success: true, data: property });
  },
);

export const getAllProperty = catchAsync(
  async (req: Request, res: Response, _next: NextFunction) => {
    const {
      gender,
      city,
      roomType,
      furnished,
      minRent,
      maxRent,
      page = "1",
      limit = "10",
    } = req.query;

    const pageNum = Math.max(Number(page), 1);
    const limitNum = Math.max(Number(limit), 1);
    const skip = (pageNum - 1) * limitNum;

    const userId = req.user?._id;

    // Match filter (avoid `any`)
    const matchFilter: Record<string, unknown> = { isActive: true };

    if (gender) {
      matchFilter.gender = { $regex: new RegExp(`^${gender}$`, "i") };
    }

    if (city) {
      const words = city
        .split(",")
        .map((w) => w.trim().toLowerCase())
        .filter(Boolean);

      if (words.length) {
        const pattern = words.map((w) => `\\b${w}\\b`).join("|");
        matchFilter.location = { $regex: new RegExp(pattern, "i") };
      }
    }

    if (roomType) {
      matchFilter.roomType = { $regex: new RegExp(`^${roomType}$`, "i") };
    }

    if (furnished) {
      matchFilter.furnished = { $regex: new RegExp(`^${furnished}$`, "i") };
    }

    if (minRent || maxRent) {
      const rentFilter: Record<string, number> = {};

      const min = Number(minRent);
      const max = Number(maxRent);

      if (!isNaN(min)) rentFilter.$gte = min;
      if (!isNaN(max)) rentFilter.$lte = max;

      matchFilter.rent = rentFilter;
    }

    const hasActiveSubscription = userId
      ? await checkSubscription(userId)
      : false;

    const userObjectId = userId ?? null;

    const [result] = await Property.aggregate<{
      metadata: { total: number }[];
      data: unknown[];
    }>([
      { $match: matchFilter },

      {
        $facet: {
          metadata: [{ $count: "total" }],
          data: [
            { $sort: { createdAt: -1 } },
            { $skip: skip },
            { $limit: limitNum },

            {
              $lookup: {
                from: "users",
                localField: "user",
                foreignField: "_id",
                as: "user",
              },
            },
            { $unwind: "$user" },

            ...(userObjectId
              ? [
                  {
                    $lookup: {
                      from: "likes",
                      let: { propertyId: "$_id" },
                      pipeline: [
                        {
                          $match: {
                            $expr: {
                              $and: [
                                { $eq: ["$propertyId", "$$propertyId"] },
                                { $eq: ["$userId", userObjectId] },
                              ],
                            },
                          },
                        },
                      ],
                      as: "likeData",
                    },
                  },
                ]
              : []),

            {
              $project: {
                _id: 1,
                description: hasActiveSubscription ? "$description" : null,
                mobileVisible: 1,
                status: 1,
                furnished: 1,
                gender: 1,
                highlights: 1,
                occupancy: 1,
                rent: 1,
                amenities: 1,
                images: 1,
                location: 1,
                isActive: 1,
                teamInterest: 1,
                pgInterest: 1,
                roomType: 1,
                createdAt: 1,
                updatedAt: 1,
                user: {
                  _id: "$user._id",
                  name: "$user.name",
                  email: "$user.email",
                  image: "$user.image",
                  phoneNumber: {
                    $cond: {
                      if: {
                        $and: [
                          { $eq: ["$mobileVisible", true] },
                          { $eq: [hasActiveSubscription, true] },
                        ],
                      },
                      then: "$user.phoneNumber",
                      else: null,
                    },
                  },
                  preferences: "$user.preferences",
                  gender: "$user.gender",
                  isVerified: "$user.isVerified",
                  createdAt: "$user.createdAt",
                },
                liked: userObjectId
                  ? { $gt: [{ $size: "$likeData" }, 0] }
                  : false,
              },
            },
          ],
        },
      },
    ]);

    const total = result?.metadata?.[0]?.total ?? 0;

    return res.status(200).json({
      success: true,
      data: result?.data ?? [],
      pagination: {
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum),
        limit: limitNum,
      },
    });
  },
);

export const getPropertyOne = catchAsync(async (_req, res, _next) => {
  res.status(200).json({ status: "success", data: [] });
});

export const updateProperty = catchAsync(async (_req, res, _next) => {
  res.status(200).json({ status: "success", data: [] });
});

export const deleteProperty = catchAsync(async (_req, res, _next) => {
  res.status(200).json({ status: "success", data: [] });
});
