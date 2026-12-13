
export async function GET(
  req: Request,
  { params }: Context
) {
  try {
    const session = await getServerSession(authOptions)
    const userId = session?.user?.id

    const post = await prisma.post.findUnique({
      where: { id: params.id },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatar: true,
            role: true,
            level: true,
          },
        },
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
        ...(userId
          ? {
              likes: {
                where: { userId },
                select: { id: true },
              },
              bookmarks: {
                where: { userId },
                select: { id: true },
              },
            }
          : {}),
      },
    })

    if (!post) {
      return NextResponse.json(
        { success: false, message: 'Postingan tidak ditemukan' },
        { status: 404 }
      )
    }

    if (post.userId !== userId) {
      if (userId) {
        const block = await prisma.userBlock.findFirst({
          where: {
            OR: [
              { blockerId: userId, blockedId: post.userId },
              { blockerId: post.userId, blockedId: userId },
            ],
          },
          select: { id: true },
        })

        if (block) {
          return NextResponse.json(
            { success: false, message: 'Postingan tidak tersedia' },
            { status: 404 }
          )
        }
      }

      if (post.visibility === 'PRIVATE') {
        return NextResponse.json(
          { success: false, message: 'Postingan tidak tersedia' },
          { status: 404 }
        )
      }

      if (post.visibility === 'FOLLOWERS') {
        if (!userId) {
          return NextResponse.json(
            { success: false, message: 'Postingan tidak tersedia' },
            { status: 404 }
          )
        }

        const follow = await prisma.follow.findUnique({
          where: {
            followerId_followingId: {
              followerId: userId,
              followingId: post.userId,
            },
          },
          select: { id: true },
        })

        if (!follow) {
          return NextResponse.json(
            { success: false, message: 'Postingan tidak tersedia' },
            { status: 404 }
          )
        }
      }
    }

    return NextResponse.json({
      success: true,
      post: {
        ...post,
        isLiked: 'likes' in post ? post.likes.length > 0 : false,
        isBookmarked:
          'bookmarks' in post ? post.bookmarks.length > 0 : false,
      },
    })
  } catch (error) {
    console.error('GET POST DETAIL ERROR:', error)
    return NextResponse.json(
      { success: false, message: 'Gagal mengambil postingan' },
      { status: 500 }
    )
  }
}
    
