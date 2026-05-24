import User from '../models/User.js';

export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      res.json(user);
    } else { 
      res.json({
        ...req.user,
        message: "User not found in DB. Showing mock auth data.",
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      if (req.body.rollNumber !== undefined) {
        user.rollNumber = req.body.rollNumber;
      }
      
      if (req.body.notificationPrefs) {
        user.notificationPrefs = {
          ...user.notificationPrefs,
          ...req.body.notificationPrefs,
        };
      }

      if (req.body.department !== undefined) {
        user.department = req.body.department;
      }

      if (req.body.boardOrConstituency !== undefined) {
        user.boardOrConstituency = req.body.boardOrConstituency;
      }

      if (req.body.jobTitle !== undefined) {
        user.jobTitle = req.body.jobTitle;
      }

      if (req.body.officeLocation !== undefined) {
        user.officeLocation = req.body.officeLocation;
      }

      const updatedUser = await user.save();
      res.json(updatedUser);
    } else {
      res.status(404).json({ message: 'User not found in database. Create a real user to test updates.' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const syncMicrosoftProfile = async (req, res) => {
  try {
    const profile = {
      id: req.user.microsoftId || req.body.microsoftId || req.user._id,
      displayName: req.body.name || req.user.name,
      givenName: req.body.givenName || null,
      surname: req.body.surname || null,
      mail: req.body.email || req.user.email,
      userPrincipalName: req.body.email || req.user.email,
      jobTitle: req.body.jobTitle || null,
      officeLocation: req.body.officeLocation || null,
      tenantId: req.body.tenantId || null,
    };

    const user = await User.upsertMicrosoftUser(profile, req.body.accessToken || null);
    res.status(200).json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).sort({ name: 1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateUserRole = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (user) {
      if (req.body.role) {
        user.role = req.body.role;
      }
      if (req.body.boardOrConstituency !== undefined) {
        user.boardOrConstituency = req.body.boardOrConstituency;
      }

      const updatedUser = await user.save();
      res.json(updatedUser);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};


export const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (user) {
      if (typeof req.body.isActive === 'boolean') {
        user.isActive = req.body.isActive;
      } else {
        user.isActive = !user.isActive;
      }

      const updatedUser = await user.save();
      res.json(updatedUser);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
