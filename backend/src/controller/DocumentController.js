import DocumentService from '../services/DocumentService.js';

class DocumentController {
  static async upload(req, res) {
    try {
      const { userId, username } = req.query; // or req.query if passed via query
      const file = req.file;

      if (!userId || !username) {
        return res
          .status(400)
          .json({ error: 'userId and username are required' });
      }

      const document = await DocumentService.uploadDocument(
        file,
        parseInt(userId),
        username,
      );

      res.status(201).json({
        success: true,
        message: 'Document uploaded successfully',
        data: document,
      });
    } catch (error) {
      console.error('Upload Error:', error.message);
      res.status(500).json({ error: error.message });
    }
  }

  static async getDocumentsByUserId(req, res) {
    try {
      const { userId } = req.params;
      if (!userId) {
        return res.json({
          success: false,
          message: 'userId is required',
        });
      }
      const documents = await DocumentService.getAllDocumentsByUserId(userId);
      res.json({
        success: true,
        message: 'Documents fetched successfully',
        data: documents,
      });
    } catch (error) {
      console.error('Get Documents Error:', error.message);
      return res.status(500).json({ error: error.message });
    }
  }

  static async getDocumentById(req, res) {
    try {
      const { id } = req.params;
      if (!id) {
        return res.json({
          success: false,
          message: 'id is required',
        });
      }
      const document = await DocumentService.getDocumentById(id);
      res.json({
        success: true,
        message: 'Document fetched successfully',
        data: document,
      });
    } catch (error) {
      console.error('Get Document Error:', error.message);
      return res.status(500).json({ error: error.message });
    }
  }

  static async DeleteDocumentById(req, res) {
    try {
      const { id } = req.params;
      if (!id) {
        return res.json({
          success: false,
          message: 'id is required',
        });
      }
      const document = await DocumentService.DeleteDocumentById(id);
      res.json({
        success: true,
        message: 'Document deleted successfully',
        data: document,
      });
    } catch (error) {
      console.error('Get Document Error:', error.message);
      return res.status(500).json({ error: error.message });
    }
  }
}

export default DocumentController;






// import DocumentService from '../services/DocumentService.js';

// class DocumentController {
//   static async upload(req, res) {
//     try {
//       const { userId, username } = req.query;
//       const file = req.file;

//       if (!userId || !username) {
//         return res.status(400).json({
//           success: false,
//           message: 'userId and username are required',
//         });
//       }

//       const document = await DocumentService.uploadDocument(
//         file,
//         parseInt(userId),
//         username,
//       );

//       return res.status(201).json({
//         success: true,
//         message: 'Document uploaded successfully',
//         id: document?.id,
//         data: document,
//       });
//     } catch (error) {
//       console.error('Upload Error:', error.message);
//       return res.status(500).json({
//         success: false,
//         message: error.message,
//       });
//     }
//   }

//   static async getDocumentsByUserId(req, res) {
//     try {
//       const { userId } = req.params;

//       if (!userId) {
//         return res.status(400).json({
//           success: false,
//           message: 'userId is required',
//         });
//       }

//       const documents = await DocumentService.getAllDocumentsByUserId(userId);

//       return res.status(200).json({
//         success: true,
//         message: 'Documents fetched successfully',
//         data: documents,
//       });
//     } catch (error) {
//       console.error('Get Documents Error:', error.message);
//       return res.status(500).json({
//         success: false,
//         message: error.message,
//       });
//     }
//   }

//   static async getDocumentById(req, res) {
//     try {
//       const { id } = req.params;

//       if (!id) {
//         return res.status(400).json({
//           success: false,
//           message: 'id is required',
//         });
//       }

//       const document = await DocumentService.getDocumentById(id);

//       return res.status(200).json({
//         success: true,
//         message: 'Document fetched successfully',
//         id: document?.id,
//         data: document,
//       });
//     } catch (error) {
//       console.error('Get Document Error:', error.message);
//       return res.status(500).json({
//         success: false,
//         message: error.message,
//       });
//     }
//   }

//   static async DeleteDocumentById(req, res) {
//     try {
//       const { id } = req.params;

//       if (!id) {
//         return res.status(400).json({
//           success: false,
//           message: 'id is required',
//         });
//       }

//       const document = await DocumentService.DeleteDocumentById(id);

//       return res.status(200).json({
//         success: true,
//         message: 'Document deleted successfully',
//         id: document?.id,
//         data: document,
//       });
//     } catch (error) {
//       console.error('Delete Document Error:', error.message);
//       return res.status(500).json({
//         success: false,
//         message: error.message,
//       });
//     }
//   }

//   // Improved analysis response endpoint (use if routed here)
//   static async completeAnalysis(req, res) {
//     try {
//       const { docId, score } = req.body;

//       if (!docId) {
//         return res.status(400).json({
//           success: false,
//           message: 'docId is required',
//         });
//       }

//       const updatedDoc = await DocumentService.completeAnalysis(docId, score);

//       return res.status(200).json({
//         success: true,
//         id: updatedDoc.id,
//         data: updatedDoc,
//       });
//     } catch (error) {
//       console.error('Analysis Error:', error.message);
//       return res.status(500).json({
//         success: false,
//         message: error.message,
//       });
//     }
//   }
// }

// export default DocumentController;