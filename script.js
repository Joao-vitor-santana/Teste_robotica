// Variável para armazenar as respostas do usuário
let userAnswers = [];

// Letras para identificar as alternativas
const letters = ["A", "B", "C", "D"];

// Função para carregar as questões na página de prova
function loadQuestions() {
  const container = document.getElementById('questionsContainer');
  userAnswers = new Array(questions.length).fill(null);
  
  questions.forEach((q, index) => {
    const questionDiv = document.createElement('div');
    questionDiv.className = 'question';
    
    const questionTitle = document.createElement('h3');
    questionTitle.textContent = `Questão ${index + 1}: ${q.question}`;
    questionDiv.appendChild(questionTitle);
    
    // Cria as alternativas com letras A, B, C, D
    q.options.forEach((option, i) => {
      const label = document.createElement('label');
      label.className = 'option';
      
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = `question${index}`;
      radio.value = i;
      radio.addEventListener('change', function() {
        userAnswers[index] = parseInt(this.value);
        checkAllAnswered();
      });
      
      const letterSpan = document.createElement('span');
      letterSpan.className = 'letter';
      letterSpan.textContent = letters[i] + ') ';
      
      label.appendChild(radio);
      label.appendChild(letterSpan);
      label.appendChild(document.createTextNode(option));
      questionDiv.appendChild(label);
    });
    
    container.appendChild(questionDiv);
  });
}

// Verifica se todas as questões foram respondidas para habilitar o botão de conclusão
function checkAllAnswered() {
  const allAnswered = userAnswers.every(answer => answer !== null);
  document.getElementById('concluirBtn').disabled = !allAnswered;
}

// Evento do botão “Concluir Prova”
document.getElementById('concluirBtn').addEventListener('click', function() {
  localStorage.setItem('userAnswers', JSON.stringify(userAnswers));
  window.location.href = "result.html";
});

// Exibe os resultados na página de resultado
function displayResult() {
  const userData = JSON.parse(localStorage.getItem('userData'));
  const userAnswers = JSON.parse(localStorage.getItem('userAnswers'));
  const userInfoDiv = document.getElementById('userInfo');
  userInfoDiv.innerHTML = `<p><strong>Nome:</strong> ${userData.name}</p>
                           <p><strong>Série:</strong> ${userData.serie}</p>
                           <p><strong>Classe:</strong> ${userData.classe}</p>
                           <p><strong>Participação:</strong> ${userData.participacao}</p>`;
  
  const resultContainer = document.getElementById('resultContainer');
  let totalScore = 0;
  
  questions.forEach((q, index) => {
    const userAnswer = userAnswers[index];
    const isCorrect = userAnswer === q.answer;
    if (isCorrect) totalScore++;
    
    const questionDiv = document.createElement('div');
    questionDiv.className = 'result-question';
    
    const questionTitle = document.createElement('h3');
    questionTitle.textContent = `Questão ${index + 1}: ${q.question}`;
    questionDiv.appendChild(questionTitle);
    
    const ul = document.createElement('ul');
    q.options.forEach((option, i) => {
      const li = document.createElement('li');
      li.textContent = `${letters[i]}) ${option}`;
      
      // Aqui, somente mostramos a resposta correta na tela de resultado
      if (i === q.answer) {
        li.classList.add('correct');
        li.textContent += " (Correta)";
      }
      
      // A resposta do usuário será indicada sem repetir a resposta correta
      if (userAnswer === i) {
        li.classList.add(isCorrect ? 'selected' : 'wrong');
        li.textContent += isCorrect ? " - Sua resposta (Correta)" : " - Sua resposta (Errada)";
      }
      
      ul.appendChild(li);
    });
    questionDiv.appendChild(ul);
    
    const scoreP = document.createElement('p');
    scoreP.textContent = `Pontos: ${isCorrect ? 1 : 0}`;
    questionDiv.appendChild(scoreP);
    
    resultContainer.appendChild(questionDiv);
  });
  
  const scoreDisplay = document.createElement('h2');
  scoreDisplay.textContent = `Total de acertos: ${totalScore} de ${questions.length}`;
  resultContainer.insertBefore(scoreDisplay, resultContainer.firstChild);
  
  // Atualiza o listener do botão de exportação para baixar a página como PNG
  document.getElementById('exportBtn').addEventListener('click', function() {
    // Garantir que a rolagem aconteça antes da captura
    window.scrollTo(0, 0); // Scroll para o topo antes de capturar

    // Esperar o scroll terminar antes de gerar a captura
    setTimeout(() => {
      exportResultsInZip(userData, totalScore, resultContainer.innerHTML);
    }, 500); // Tempo para a rolagem finalizar
  });
}

// Função auxiliar para remover acentos e caracteres especiais do nome
function removeAccents(str) {
  return str.normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-zA-Z0-9]/g, "")
            .toLowerCase();
}

// Função para exportar os resultados como arquivo ZIP contendo PNG e TXT dentro de uma pasta
function exportResultsInZip(userData, totalScore, resultHtml) {
  const zip = new JSZip(); // Instancia o objeto JSZip para criar o arquivo zip

  // Nome do diretório para o usuário
  const folderName = removeAccents(userData.name);
  
  // Criação da pasta com o nome do usuário
  const folder = zip.folder(folderName);

  // Gerando o arquivo de texto de forma mais organizada
  let textContent = `Nome: ${userData.name}\nSérie: ${userData.serie}\nClasse: ${userData.classe}\nParticipação: ${userData.participacao}\n\n`;
  textContent += `Total de acertos: ${totalScore} de ${questions.length}\n\n`;

  questions.forEach((q, index) => {
    textContent += `\nQuestão ${index + 1}: ${q.question}\n`;
    q.options.forEach((option, i) => {
      textContent += `  ${letters[i]}) ${option}\n`;
      
      // Exibindo a alternativa correta
      if (i === q.answer) {
        textContent += `    (Correta)\n`;
      }
      
      // Exibindo a resposta do usuário no TXT
      if (userAnswers[index] === i) {
        textContent += `    - Sua resposta: ${letters[i]}) ${option}\n`;
        if (userAnswers[index] === q.answer) {
          textContent += `      (Resposta Correta)\n`;
        } else {
          textContent += `      (Resposta Errada)\n`;
          textContent += `      A resposta correta é: ${letters[q.answer]}) ${q.options[q.answer]}\n`;
        }
      }
    });
    textContent += '\n'; // Espaço entre as questões
  });
  
  folder.file(`${folderName}_resultado.txt`, textContent); // Adiciona o arquivo .txt

  // Gerando o arquivo PNG com a captura da tela
  html2canvas(document.body, {
    scrollY: 0,
    scrollX: 0,
    width: document.documentElement.scrollWidth,
    height: document.documentElement.scrollHeight,
    windowWidth: document.documentElement.scrollWidth,
    windowHeight: document.documentElement.scrollHeight,
    useCORS: true,
    allowTaint: true
  }).then(function(canvas) {
    canvas.toBlob(function(blob) {
      folder.file(`${folderName}_resultado.png`, blob); // Adiciona o arquivo .png

      // Gera o arquivo ZIP
      zip.generateAsync({ type: "blob" }).then(function(content) {
        // Cria o link para download do ZIP
        const url = URL.createObjectURL(content);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${folderName}_resultado.zip`; // Nome do arquivo ZIP
        a.click();
        URL.revokeObjectURL(url);
      });
    });
  });
}
