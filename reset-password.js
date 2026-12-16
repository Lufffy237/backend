const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function resetFirstUserPassword() {
  const newPassword = 'Admin123!'; 

  try {
    console.log('🔄 Recherche du premier utilisateur dans la base de données...');
    
    // On cherche le tout premier utilisateur créé, peu importe son email
    const user = await prisma.user.findFirst({
      orderBy: { createdAt: 'asc' }
    });

    if (!user) {
      console.error('❌ ÉCHEC : Aucun utilisateur trouvé dans la base de données.');
      console.log('💡 Tu dois d\'abord créer un utilisateur via un script de seed ou directement en base de données.');
      return;
    }

    console.log(`👤 Utilisateur trouvé ! Email : ${user.email}`);
    console.log('🔄 Hachage du nouveau mot de passe...');
    
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    console.log('🔄 Mise à jour du mot de passe et activation du compte...');
    const updatedUser = await prisma.user.update({
      where: { id: user.id }, // On met à jour par ID, c'est plus sûr
      data: { 
        password: hashedPassword,
        isActive: true // On s'assure que le compte est bien activé
      }
    });

    console.log('✅ SUCCÈS ABSOLU !');
    console.log(`📧 Email de connexion à utiliser : ${updatedUser.email}`);
    console.log(`🔑 Nouveau mot de passe : ${newPassword}`);
    console.log('⚠️ Pense à changer ce mot de passe après ta connexion dans ton profil !');

  } catch (error) {
    console.error('❌ ÉCHEC :', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

resetFirstUserPassword();