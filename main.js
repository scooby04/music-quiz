const quizContainer = document.getElementById('quizContainer')
const albumCover = document.getElementById('albumCover')
const answers = document.getElementById('answers')
const question = document.getElementById('question')
const score = document.getElementById('score')
const answerButtons = document.querySelectorAll('.answers button')
const errorMessage = document.getElementById('errorMessage')

// 1. ახალი ლინკი: Deezer-ის მსოფლიო ჩარტების ტოპ სიმღერები
const quizURL = 'https://corsproxy.io/?https://api.deezer.com/chart/0/tracks'
const quizData = []

let currentQuestion = 0
let scoreValue = 0
let attempts = 0 

// მასივის ელემენტების ასარევი ფუნქცია
function shuffle(array) {
    return array.sort(() => Math.random() - 0.5)
}

// 2. აპლიკაციის ჩატვირთვა და 12 კითხვის მომზადება
async function loadQuiz() {
    try {
        const response = await fetch(quizURL)
        const data = await response.json()

        // ვამოწმებთ სად დევს სიმღერების მასივი მოსულ პასუხში
        const songs = data.tracks ? data.tracks.data : data.data;

        if (!songs || songs.length === 0) {
            question.innerHTML = "მონაცემები ვერ ჩაიტვირთა. დაარეფრეშეთ საიტი.";
            return;
        }

        songs.forEach(song => {
            const correctAnswer = song.artist.name;
            
            // არასწორი პასუხების დიდი ბაზა (Pool)
            let pool = ["Drake", "Ariana Grande", "The Weeknd", "Bruno Mars", "Eminem", "Rihanna", "Taylor Swift", "Ed Sheeran", "Billie Eilish"];
            
            // უსაფრთხოება: თუ რეალური მომღერალი Drake-ია, მას ამ სიიდან ვშლით
            pool = pool.filter(name => name.toLowerCase() !== correctAnswer.toLowerCase());
            
            // არასწორებს ავურევთ და მხოლოდ 3 ცალს ავარჩევთ
            shuffle(pool);
            const fakeOptions = pool.slice(0, 3);

            // ვაერთიანებთ 1 სწორ და 3 არასწორ პასუხს და კიდევ ერთხელ ვურევთ ღილაკებისთვის
            const options = shuffle([correctAnswer, ...fakeOptions]);

            quizData.push({
                question: "Guess the Artist",
                image: song.album.cover_medium,
                correct: correctAnswer,
                options: options
            });
        });

        // ავურიოთ მთლიანი ქვიზის კითხვები, რომ ყოველ ჩართვაზე სხვადასხვა იყოს
        shuffle(quizData);

        // ლიმიტი: ვტოვებთ ზუსტად 12 კითხვას, ზედმეტს ვყრით
        if (quizData.length > 12) {
            quizData.length = 12; 
        }

        showQuestion();
    } catch (error) {
        console.error("ქვიზი ვერ ჩაიტვირთა:", error);
        question.innerHTML = "Error loading quiz. Please refresh.";
    }
}

// 3. მიმდინარე კითხვის გამოტანა ეკრანზე
function showQuestion() {
    // თუ 12-ვე კითხვა ამოიწურა, ვასრულებთ თამაშს
    if (currentQuestion >= quizData.length) {
        endQuiz()
        return
    }

    // ყოველ ახალ კითხვაზე მცდელობების მთვლელი ნულდება
    attempts = 0;

    const current = quizData[currentQuestion]
    question.innerHTML = current.question 
    albumCover.src = current.image
    albumCover.style.display = "block"; 

    answerButtons.forEach((btn, index) => {
        btn.innerHTML = current.options[index]
        btn.disabled = false; // წინა კითხვიდან დაბლოკილი ღილაკების გახსნა
    
        btn.onclick = () => {
            // .trim() იცავს კოდს ფარული ცარიელი ადგილებისგან (spaces) ტექსტში
            checkAnswer(btn.innerHTML.trim(), current.correct.trim())
        }
    })
}

// 4. პასუხის შემოწმება (ორმაგი ცდის ლოგიკა)
function checkAnswer(selected, correct) {
    if (selected === correct) {
        // თუ გამოიცნო (პირველზევე ან მეორე შანსზე), იღებს ქულას და გადადის
        scoreValue++
        score.innerHTML = "Score: " + scoreValue
        nextQuestion()
    } else {
        attempts++ // შეეშალა? მცდელობას ვუმატებთ 1-ს

        if (attempts < 2) {
            // პირველი არასწორი ცდა -> ვრჩებით იგივე კითხვაზე!
            errorMessage.innerHTML = "არასწორია! დაგრჩა 1 მცდელობა, სცადე თავიდან.";
            errorMessage.style.display = "block";

            setTimeout(() => {
                errorMessage.style.display = 'none'
            }, 1200)
        } else {
            // მეორე არასწორი ცდა -> ცდები ამოიწურა, ვეუბნებით პასუხს და გადავყავართ
            errorMessage.innerHTML = `Error! მცდელობები ამოიწურა. სწორი პასუხი იყო: ${correct}`;
            errorMessage.style.display = "block";

            // დროებით ვბლოკავთ ღილაკებს, სანამ ერორი ეკრანზეა
            answerButtons.forEach(btn => btn.disabled = true);

            setTimeout(() => {
                errorMessage.style.display = 'none'
                answerButtons.forEach(btn => btn.disabled = false)
                nextQuestion() // მხოლოდ ახლა გადადის შემდეგზე
            }, 1500)
        }
    }
}

// 5. შემდეგ კითხვაზე გადასვლის დამხმარე ფუნქცია
function nextQuestion() {
    currentQuestion++
    showQuestion()
}

// 6. ქვიზის დასრულება
function endQuiz() {
    question.innerHTML = `Quiz Finished! Your Score: ${scoreValue}/${quizData.length}`;
    albumCover.style.display = 'none'
    answers.style.display = 'none'
}

// ქვიზის სტარტი საიტის ჩატვირთვისთანავე
loadQuiz()