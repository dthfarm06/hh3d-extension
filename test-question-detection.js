// Test script to verify question detection fix
// This simulates the fixed detectCurrentQuestion function

// Simulated questionData (subset)
const questionData = [
    {
        "stt": 93,
        "cau_hoi": "Sư Phụ thứ 2 của Lý Trường Thọ trong phim",
        "dap_an": "Thái Thanh Thánh Nhân"
    }
];

// Test function - simulates the fixed production mode logic
function testQuestionDetection() {
    console.log('=== Testing Question Detection Fix ===');
    
    // Simulate the question from the webpage
    const testQuestion = "Sư Phụ thứ 2 của Lý Trường Thọ trong phim";
    
    console.log('Input question:', testQuestion);
    
    // Test the fixed detection logic
    function detectQuestionText(text) {
        if (!text) return false;
        
        if (text.length < 10 || text.length > 500) return false;
        
        const hasQuestionMark = text.includes('?');
        const looksLikeQuestion = text.includes('ai') || text.includes('gì') || text.includes('như thế nào') ||
                                text.includes('bao nhiêu') || text.includes('ở đâu') || text.includes('khi nào') ||
                                text.includes('tại sao') || text.includes('có phải') || text.includes('trong phim') ||
                                text.includes('của') || text.includes('là');
        
        return hasQuestionMark || looksLikeQuestion;
    }
    
    // Test detection
    const wouldDetect = detectQuestionText(testQuestion);
    console.log('Would detect question:', wouldDetect);
    console.log('Reason: Contains "trong phim" and "của"');
    
    // Test answer finding
    function findAnswer(question) {
        if (!question) return null;
        
        const cleanQuestion = question.replace(/\s+/g, ' ').trim().toLowerCase();
        console.log('Cleaned question:', cleanQuestion);
        
        // Find exact match
        let foundItem = questionData.find(item => 
            item.cau_hoi.replace(/\s+/g, ' ').trim().toLowerCase() === cleanQuestion
        );
        
        if (foundItem) {
            console.log('Found exact match:', foundItem.cau_hoi, '->', foundItem.dap_an);
            return foundItem;
        }
        
        // Find partial match
        foundItem = questionData.find(item => {
            const cleanDbQuestion = item.cau_hoi.replace(/\s+/g, ' ').trim().toLowerCase();
            return cleanDbQuestion.includes(cleanQuestion) || 
                   cleanQuestion.includes(cleanDbQuestion);
        });
        
        if (foundItem) {
            console.log('Found partial match:', foundItem.cau_hoi, '->', foundItem.dap_an);
            return foundItem;
        }
        
        console.log('No match found');
        return null;
    }
    
    const answer = findAnswer(testQuestion);
    
    console.log('=== Test Results ===');
    console.log('Question detected:', wouldDetect);
    console.log('Answer found:', answer ? answer.dap_an : 'None');
    console.log('Expected answer: Thái Thanh Thánh Nhân');
    console.log('Success:', answer && answer.dap_an === 'Thái Thanh Thánh Nhân');
}

// Run test
testQuestionDetection();